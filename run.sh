#!/usr/bin/env bash
# Serves the site on http://localhost:9001 with caching turned off,
# so a normal refresh always shows the latest files.
cd "$(dirname "$0")"
echo "Serving on http://localhost:9001  (Ctrl+C to stop)"
exec python3 -c '
import http.server, socketserver
class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Expires", "0")
        super().end_headers()
socketserver.TCPServer.allow_reuse_address = True
with http.server.ThreadingHTTPServer(("", 9001), NoCache) as httpd:
    httpd.serve_forever()
'
