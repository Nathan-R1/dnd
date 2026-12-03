#!/usr/bin/env bash
# Serves The Elvish Colonies site on http://localhost:9001
cd "$(dirname "$0")"
echo "Serving on http://localhost:9001  (Ctrl+C to stop)"
exec python3 -m http.server 9001
