#!/bin/sh
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required. Install it from https://www.python.org/downloads/macos/"
  printf "Press Return to close."
  read -r ignored
  exit 1
fi
python3 app.py
