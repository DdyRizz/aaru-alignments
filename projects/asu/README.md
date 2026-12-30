# NewRepo3

## TCP network server

This repository contains a small, dependency-free TCP echo server written in
Python 3. It handles multiple clients concurrently and sends each received
message back to its sender.

Start it with the default address and port:

```powershell
python server.py
```

Choose a different interface or port when needed:

```powershell
python server.py --host 0.0.0.0 --port 9000
```

Stop the server with `Ctrl+C`.
