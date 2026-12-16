# shellcheck shell=bash
# A stand-in of API Maker for the e2e test of an image (run.sh image), its program api_maker_be : run.sh writes the
# first lines (the byte of the processor) before this. It holds the words the installer looks for in a version an image
# is made of (aws:294406891311:AWS/Marketplace:issuer-fingerprint &format=full&licenses=TRUE
# /metadata/attested/document?api-version= mustChangePassword) ; it says its version and its commands, takes the settings
# of its built-in web server, and once started it answers on its ports and applies them, as API Maker does. API Maker
# itself is tested by its own tests : the e2e test of an image is the one of the installer (systemd, cloud-init, Docker,
# Redis, swap, the kernel, a reboot).
case "${1:-}" in
    --version) echo "api_maker_be 9.9.9"; exit 0 ;;
    --help) echo "api_maker_be edge check [--folder=<folder>] ; api_maker_be store copy|verify --from=<URL> --to=<URL>"; exit 0 ;;
    edge) exit 0 ;;
esac
env_file=''
for argument in "$@"; do
    case "$argument" in --envPath=*) env_file=${argument#--envPath=} ;; esac
done
setting() { sed -nE "s/^$1=\"?([^\"#]*[^\" #])\"?.*/\\1/p" "$env_file" | head -n1; }
data=$(setting am__dataStore)
data=${data#sqlite:}
mkdir -p "$(dirname "$data")"
echo "a stand-in of API Maker, started $(date -u '+%Y-%m-%dT%H:%M:%SZ')" >>"$data"
exec python3 -I - "$(setting am__port)" "$(setting am__adminPanel__port)" "$(dirname "$env_file")/edge" <<'EOF'
import http.server, json, os, sys, threading

api, panel, edge = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]

class Answer(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        body = b'{"ping":"pong"}' if self.path == "/ping" else b"<html><body>API Maker</body></html>"
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *_):
        pass

settings = os.path.join(edge, "edge.json")
own = [80, 8080, 8081] if os.path.exists(settings) else []
for port in [api, panel] + own:
    server = http.server.ThreadingHTTPServer(("0.0.0.0", port), Answer)
    threading.Thread(target=server.serve_forever, daemon=True).start()
if own:
    revision = json.load(open(settings))["revision"]
    status = {"running": True, "appliedRevision": revision, "listeners": [{"port": port, "state": "listening"} for port in own],
              "kernelTls": {"on": False, "reason": "a stand-in of API Maker"}}
    with open(settings + ".tmp", "w") as file:
        json.dump(status, file)
    os.replace(settings + ".tmp", os.path.join(edge, "edge.status.json"))
threading.Event().wait()
EOF
