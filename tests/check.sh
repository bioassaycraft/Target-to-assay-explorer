set -eu
base=http://127.0.0.1:8787
check(){ expected=$1; shift; actual=$(curl -sS -o /dev/null -w '%{http_code}' "$@"); echo "$expected / $actual";test "$actual" = "$expected"; }
check 200 "$base/"
check 403 -X POST "$base/api/bio?q=CD20"
check 403 -H 'Sec-Fetch-Site: cross-site' "$base/api/bio?q=CD20"
check 400 "$base/api/bio?q=bad%20input"
check 404 "$base/server.js"
check 404 "$base/api/unknown?q=CD3"
check 403 -X OPTIONS "$base/api/papers?q=CD3"
