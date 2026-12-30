CREATE TABLE IF NOT EXISTS client_sessions (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	client_host TEXT NOT NULL,
	client_port INTEGER NOT NULL,
	connected_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
	disconnected_at TEXT,
	bytes_received INTEGER NOT NULL DEFAULT 0,
	bytes_sent INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_client_sessions_connected_at
	ON client_sessions (connected_at);
