#!/usr/bin/env python3
"""A small concurrent TCP echo server."""

from __future__ import annotations

import argparse
import ipaddress
import os
import secrets
import socket
import threading
from dataclasses import dataclass
from typing import Final
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from database import finish_session, initialize_database, start_session


AUTH_TIMEOUT: Final[float] = 10.0
MAX_AUTH_LINE: Final[int] = 4096


@dataclass(frozen=True)
class ServerConfig:
    allowed_networks: tuple[ipaddress.IPv4Network | ipaddress.IPv6Network, ...]
    auth_token: str | None


def create_http_handler(config: ServerConfig) -> type[BaseHTTPRequestHandler]:
    class HttpHandler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            address = (self.client_address[0], self.client_address[1])
            if not is_allowed(address, config):
                self.send_error(403, "Client address is not allowed")
                return

            if config.auth_token is not None:
                authorization = self.headers.get("Authorization", "")
                expected = f"Bearer {config.auth_token}"
                if not secrets.compare_digest(authorization, expected):
                    self.send_response(401)
                    self.send_header("WWW-Authenticate", "Bearer")
                    self.end_headers()
                    return

            if self.path == "/health":
                body = b'{"status":"ok"}\n'
                content_type = "application/json"
            elif self.path == "/":
                body = (
                    b"<!doctype html><html><head><title>Private TCP Server</title>"
                    b"</head><body><h1>Private TCP Server</h1>"
                    b"<p>HTTP service is running.</p>"
                    b"<p>TCP echo service: 127.0.0.1:9000</p>"
                    b"<p>Health: <a href='/health'>/health</a></p>"
                    b"</body></html>"
                )
                content_type = "text/html; charset=utf-8"
            else:
                self.send_error(404, "Not found")
                return

            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, format: str, *args: object) -> None:
            print(f"HTTP {self.address_string()} - {format % args}")

    return HttpHandler


def parse_allowed_networks(value: str | None) -> tuple[
    ipaddress.IPv4Network | ipaddress.IPv6Network, ...
]:
    if not value:
        return ()

    try:
        return tuple(ipaddress.ip_network(item.strip()) for item in value.split(",") if item.strip())
    except ValueError as error:
        raise ValueError(f"invalid IP address or network in --allow: {error}") from error


def is_allowed(address: tuple[str, int], config: ServerConfig) -> bool:
    if not config.allowed_networks:
        return True

    try:
        client_ip = ipaddress.ip_address(address[0])
    except ValueError:
        return False
    return any(client_ip in network for network in config.allowed_networks)


def authenticate(client_socket: socket.socket, expected_token: str) -> bytes | None:
    client_socket.settimeout(AUTH_TIMEOUT)
    received = bytearray()

    while b"\n" not in received and len(received) <= MAX_AUTH_LINE:
        chunk = client_socket.recv(1024)
        if not chunk:
            return None
        received.extend(chunk)

    newline_index = received.find(b"\n")
    if newline_index < 0 or newline_index > MAX_AUTH_LINE:
        return None

    auth_line = bytes(received[:newline_index]).rstrip(b"\r")
    expected_line = f"AUTH {expected_token}".encode("utf-8")
    if not secrets.compare_digest(auth_line, expected_line):
        return None

    client_socket.sendall(b"OK\n")
    return bytes(received[newline_index + 1 :])


def handle_client(
    client_socket: socket.socket,
    address: tuple[str, int],
    config: ServerConfig,
) -> None:
    if not is_allowed(address, config):
        print(f"Rejected client: {address[0]}:{address[1]}")
        client_socket.close()
        return

    print(f"Client connected: {address[0]}:{address[1]}")
    pending_data = b""

    try:
        if config.auth_token is not None:
            authenticated_data = authenticate(client_socket, config.auth_token)
            if authenticated_data is None:
                client_socket.close()
                return
            pending_data = authenticated_data
            client_socket.settimeout(None)
    except (ConnectionError, socket.timeout):
        client_socket.close()
        return

    session_id = start_session(address[0], address[1])
    bytes_received = 0
    bytes_sent = 0

    try:
        with client_socket:
            while True:
                data = pending_data or client_socket.recv(4096)
                pending_data = b""
                if not data:
                    break
                bytes_received += len(data)
                client_socket.sendall(data)
                bytes_sent += len(data)
    finally:
        finish_session(session_id, bytes_received, bytes_sent)
        print(f"Client disconnected: {address[0]}:{address[1]}")


def run_server(
    host: str,
    port: int,
    config: ServerConfig,
    http_host: str,
    http_port: int,
) -> None:
    initialize_database()

    http_server = ThreadingHTTPServer(
        (http_host, http_port),
        create_http_handler(config),
    )
    http_thread = threading.Thread(target=http_server.serve_forever, daemon=True)
    http_thread.start()
    print(f"HTTP status page: http://{http_host}:{http_port}")

    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server_socket:
            server_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            server_socket.bind((host, port))
            server_socket.listen()
            print(f"TCP echo server: {host}:{port}. Press Ctrl+C to stop.")

            while True:
                client_socket, address = server_socket.accept()
                client_thread = threading.Thread(
                    target=handle_client,
                    args=(client_socket, address, config),
                    daemon=True,
                )
                client_thread.start()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        http_server.shutdown()
        http_server.server_close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Run a TCP echo server.")
    parser.add_argument("--host", default="127.0.0.1", help="Interface to bind to")
    parser.add_argument("--port", type=int, default=9000, help="TCP port to listen on")
    parser.add_argument(
        "--http-host",
        default="127.0.0.1",
        help="Interface for the HTTP status page",
    )
    parser.add_argument(
        "--http-port",
        type=int,
        default=8080,
        help="TCP port for the HTTP status page",
    )
    parser.add_argument(
        "--allow",
        metavar="IP_OR_CIDR,...",
        help="Comma-separated client IP addresses or CIDR networks to allow",
    )
    parser.add_argument(
        "--auth-token",
        default=os.environ.get("PRIVATE_SERVER_TOKEN"),
        help="Shared token; prefer PRIVATE_SERVER_TOKEN instead of this option",
    )
    args = parser.parse_args()

    if not 1 <= args.port <= 65535:
        parser.error("port must be between 1 and 65535")
    if not 1 <= args.http_port <= 65535:
        parser.error("HTTP port must be between 1 and 65535")
    if args.port == args.http_port and args.host == args.http_host:
        parser.error("TCP and HTTP cannot use the same host and port")

    try:
        allowed_networks = parse_allowed_networks(args.allow)
    except ValueError as error:
        parser.error(str(error))

    if args.auth_token == "":
        parser.error("the authentication token cannot be empty")

    config = ServerConfig(allowed_networks, args.auth_token)
    run_server(args.host, args.port, config, args.http_host, args.http_port)


if __name__ == "__main__":
    main()
