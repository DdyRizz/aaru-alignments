from __future__ import annotations

import sqlite3
from contextlib import closing
from pathlib import Path
from typing import Final


DATABASE_PATH: Final[Path] = Path(__file__).with_name("server.db")
SCHEMA_PATH: Final[Path] = Path(__file__).with_name("schema.sql")


def initialize_database(database_path: Path = DATABASE_PATH) -> None:
    with closing(sqlite3.connect(database_path)) as connection:
        connection.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))


def start_session(
    client_host: str,
    client_port: int,
    database_path: Path = DATABASE_PATH,
) -> int:
    with closing(sqlite3.connect(database_path)) as connection:
        cursor = connection.execute(
            """
            INSERT INTO client_sessions (client_host, client_port)
            VALUES (?, ?)
            """,
            (client_host, client_port),
        )
        return int(cursor.lastrowid)


def finish_session(
    session_id: int,
    bytes_received: int,
    bytes_sent: int,
    database_path: Path = DATABASE_PATH,
) -> None:
    with closing(sqlite3.connect(database_path)) as connection:
        connection.execute(
            """
            UPDATE client_sessions
            SET disconnected_at = CURRENT_TIMESTAMP,
                bytes_received = ?,
                bytes_sent = ?
            WHERE id = ?
            """,
            (bytes_received, bytes_sent, session_id),
        )
