#!/bin/sh
set -eu
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is required. Install it from https://www.python.org/downloads/macos/"
  open "https://www.python.org/downloads/macos/" || true
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then
    printf "Barber needs FFmpeg to export clips. Install it with Homebrew now? [y/N] "
    read -r answer
    case "$answer" in
      y|Y|yes|YES) brew install ffmpeg ;;
      *) echo "Install it later with: brew install ffmpeg"; exit 1 ;;
    esac
  else
    echo "Barber needs FFmpeg. Install Homebrew from https://brew.sh, then run: brew install ffmpeg"
    open "https://brew.sh" || true
    exit 1
  fi
fi

if ! command -v ollama >/dev/null 2>&1; then
  echo "Install Ollama for Mac, then double-click this launcher again."
  open "https://ollama.com/download/mac" || true
  exit 1
fi

open -a Ollama >/dev/null 2>&1 || true
attempt=0
until curl -fsS "http://127.0.0.1:11434/api/tags" >/dev/null 2>&1; do
  attempt=$((attempt + 1))
  if [ "$attempt" -ge 15 ]; then
    echo "Ollama did not start. Open the Ollama app and try again."
    exit 1
  fi
  sleep 2
done

model="qwen2.5:3b"
if ! ollama list | awk 'NR > 1 {print $1}' | grep -Fxq "$model"; then
  echo "Downloading the free local AI model ($model). This may take a while."
  ollama pull "$model"
fi

python3 app.py
