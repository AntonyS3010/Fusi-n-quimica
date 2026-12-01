#!/bin/bash
cd "$(dirname "$0")" || exit 1
open -a "Google Chrome" "$PWD/frontend/dist-local/index.html" || open "$PWD/frontend/dist-local/index.html"
