#!/usr/bin/env sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
if [ -d /data/data/com.termux/files/usr/lib ]; then
  export LD_LIBRARY_PATH="/data/data/com.termux/files/usr/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi

command -v python3 >/dev/null 2>&1 || { echo "python3 is required for the static-site previews." >&2; exit 1; }
[ -x "$ROOT/node_modules/.bin/next" ] || { echo "Install the website dependencies before starting the IMA preview." >&2; exit 1; }

cleanup() {
  for pid in "${next_pid:-}" "${corporate_pid:-}" "${fathom_pid:-}"; do
    [ -n "$pid" ] && kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 0' INT TERM HUP

cd "$ROOT"
"$ROOT/node_modules/.bin/next" dev --webpack --hostname 127.0.0.1 &
next_pid=$!
python3 -m http.server 8081 --bind 127.0.0.1 --directory "$ROOT/corporate" &
corporate_pid=$!
python3 -m http.server 8080 --bind 127.0.0.1 --directory "$ROOT/fathom" &
fathom_pid=$!

printf '\nLocal previews:\n  IMA:       http://127.0.0.1:3000/\n  Corporate: http://127.0.0.1:8081/\n  Fathom:    http://127.0.0.1:8080/\n\nPress Ctrl-C to stop all three servers.\n'
wait "$next_pid"
