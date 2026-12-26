#!/bin/bash
# One real call, with its answer kept in a git-ignored folder.
#
#   CALLER=<executable> call.sh <label> <tool> '<arguments as JSON>'
#
# CALLER makes the call: it takes the tool and the arguments, and prints the
# server's answer as JSON. It holds the sign-in, and this script never sees it.
set -u
[ $# -eq 3 ] || { echo "Give a label, a tool and its arguments as JSON."; exit 2; }
[ -x "${CALLER:-}" ] || { echo "Set CALLER to the executable that makes the call."; exit 2; }
root=$(cd "$(dirname "$0")/../../.." && pwd)
out="$root/.captures/run-$(date +%F)"
mkdir -p "$out"
[ ! -e "$out/$1.json" ] || { echo "$1 is used already. Give another label."; exit 2; }
printf '%s %s %s\n' "$1" "$2" "$3" >> "$out/calls.log"
"$CALLER" "$2" "$3" > "$out/$1.json" 2>&1
code=$?
python3 -I - "$out/$1.json" <<'P'
import json, sys
text = open(sys.argv[1]).read()
try:
    answer = json.loads(text[text.index('{'):])
    result = answer.get('result') or answer
    print('isError', result.get('isError'))
    for part in result.get('content', []):
        print(part.get('text', str(part)[:300])[:3500])
    if 'content' not in result:
        print(json.dumps(result)[:1500])
except ValueError:
    print('Not JSON:', text[:1500])
P
echo "[$1 exit $code]"
exit "$code"
