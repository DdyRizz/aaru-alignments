# Running the private TCP server

Requirements: Python 3.10 or newer. No third-party packages are required.

## Localhost only

The default is private to the server computer:

	python server.py

It listens on 127.0.0.1:9000. To make the restriction explicit:

	python server.py --host 127.0.0.1 --port 9000 --allow 127.0.0.1/32

## HTTP browser URL

The same command starts both services. Open this URL in a browser:

	http://127.0.0.1:8080

The HTTP health endpoint is:

	http://127.0.0.1:8080/health

The TCP echo service remains available at `127.0.0.1:9000`. TCP and HTTP use
different ports because they are different protocols. To change the HTTP
address or port:

	python server.py --http-host 127.0.0.1 --http-port 8080

When `PRIVATE_SERVER_TOKEN` is configured, the HTTP service requires an
`Authorization: Bearer <token>` header. For example:

	curl.exe -H "Authorization: Bearer replace-with-a-long-random-secret" http://127.0.0.1:8080/health

## Authentication

Set a token in the environment instead of putting it in command history:

	$env:PRIVATE_SERVER_TOKEN = "replace-with-a-long-random-secret"
	python server.py

An authenticated client must send `AUTH replace-with-a-long-random-secret` followed by a newline immediately after connecting. The server replies with `OK` and then echoes subsequent bytes. Authentication is not encryption; use it only over localhost, a trusted network, or an encrypted VPN or SSH tunnel.

## IP allowlist

Use comma-separated IP addresses or CIDR networks. Other clients are rejected before a session is recorded:

	$env:PRIVATE_SERVER_TOKEN = "replace-with-a-long-random-secret"
	python server.py --host 0.0.0.0 --port 9000 --allow 192.168.1.0/24

Multiple networks are supported with `--allow 192.168.1.0/24,10.0.0.0/8`. Binding to 0.0.0.0 is opt-in. Use a firewall and open TCP port 9000 only to the allowed network.

## SSH private access

Keep the server bound to localhost on the remote machine, then create an encrypted tunnel from the client:

	$env:PRIVATE_SERVER_TOKEN = "replace-with-a-long-random-secret"
	python server.py --host 127.0.0.1 --port 9000
	ssh -N -L 9000:127.0.0.1:9000 user@server-host

Connect to local 127.0.0.1:9000 and send the authentication line if a token is configured.

## VPN private access

After both machines join a private VPN, bind to the server VPN address and allow only the VPN subnet. For example:

	$env:PRIVATE_SERVER_TOKEN = "replace-with-a-long-random-secret"
	python server.py --host 10.8.0.1 --port 9000 --allow 10.8.0.0/24

Connect to 10.8.0.1:9000 from another VPN member. Configure the VPN and firewall separately; do not expose port 9000 directly to the public internet.

Press Ctrl+C to stop the server.
