# Barber — local video clipping tool

Barber is a free, local-first clip studio. Choose a video, paste a timestamped transcript, let a local AI model suggest moments, then export selected clips as MP4. Videos and transcripts stay on your computer; Barber does not require an account, API key, or hosted backend.

The current launch guide targets macOS. Windows and Linux support are not packaged yet.

## Requirements

- macOS 12 or later
- Python 3
- [FFmpeg](https://ffmpeg.org/)
- [Ollama for macOS](https://ollama.com/download/mac)
- A local Ollama text model (the default suggestion is `qwen2.5:3b`)

Install FFmpeg with Homebrew:

```sh
brew install ffmpeg
```

## Run Barber

Download and unzip this repository, then double-click `start-mac.command`. The first run guides you through any missing setup: it opens Ollama's official Mac download page if Ollama is missing, offers to install FFmpeg through Homebrew, starts Ollama, and downloads the free `qwen2.5:3b` model. You'll need to approve those installation steps yourself.

If macOS blocks the downloaded script, open Terminal in the unzipped folder and run:

```sh
chmod +x start-mac.command
./start-mac.command
```

Barber opens at <http://127.0.0.1:8765>. Keep the Terminal window open while using it; press `Ctrl+C` there to stop the server. If Ollama or FFmpeg was installed during setup, run the launcher again after the installation completes.

## Make a clip

1. Select a local video file.
2. Paste a transcript containing timecodes (for example, `00:01:12 Host: ...`). Subtitle text such as SRT or WebVTT is also accepted.
3. Choose an installed Ollama model and ask Barber to find clip ideas.
4. Export any suggestion as an MP4.

Suggestions are limited to timecodes present in the transcript, and exports are limited to 120 seconds each. The app does not transcribe the audio automatically yet. Install another Ollama model locally and choose it in the app if you prefer.

Uploaded source videos are kept under `~/Movies/BarberClips/source`; exported clips are saved under `~/Movies/BarberClips/clips`. Delete files from those folders when you no longer need them.

## How it works

The interface and processing API run on `127.0.0.1` on your Mac. Barber sends the transcript only to Ollama at `127.0.0.1:11434`, and uses FFmpeg locally for exports. No video or transcript is sent to GitHub or a hosted AI service. Local model speed and quality depend on your Mac.

## Test

```sh
python3 -m unittest -v
```
