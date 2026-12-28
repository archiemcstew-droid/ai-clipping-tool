const fileInput = document.querySelector("#video-file");
const dropzone = document.querySelector("#dropzone");
const transcriptInput = document.querySelector("#transcript");
const modelSelect = document.querySelector("#model-select");
const analyzeButton = document.querySelector("#analyze-button");
const errorMessage = document.querySelector("#error-message");
const results = document.querySelector("#results");

let uploadedVideo = null;
let previewUrl = null;
let availableTools = false;

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function updateAnalyzeButton() {
  analyzeButton.disabled = !availableTools || !uploadedVideo || !transcriptInput.value.trim();
}

async function refreshStatus() {
  const ffmpegPill = document.querySelector("#ffmpeg-status");
  const ollamaPill = document.querySelector("#ollama-status");
  const modelHelp = document.querySelector("#setup-help");
  ffmpegPill.className = "pill";
  ollamaPill.className = "pill";
  ffmpegPill.textContent = "Checking…";
  ollamaPill.textContent = "Checking…";

  try {
    const status = await requestJson("/api/status");
    const mediaReady = status.ffmpeg && status.ffprobe;
    ffmpegPill.textContent = mediaReady ? "Ready" : "Install needed";
    ffmpegPill.classList.add(mediaReady ? "ok" : "bad");
    ollamaPill.textContent = status.ollama ? "Ready" : "Start Ollama";
    ollamaPill.classList.add(status.ollama ? "ok" : "bad");

    modelSelect.replaceChildren();
    for (const model of status.models) {
      const option = document.createElement("option");
      option.value = model;
      option.textContent = model;
      modelSelect.append(option);
    }
    modelSelect.disabled = status.models.length === 0;
    if (status.models.includes("qwen2.5:3b")) modelSelect.value = "qwen2.5:3b";
    availableTools = mediaReady && status.models.length > 0;
    if (!mediaReady) {
      modelHelp.textContent = "Install FFmpeg with brew install ffmpeg. Install and open Ollama, then run ollama pull qwen2.5:3b in Terminal.";
    } else if (!status.ollama) {
      modelHelp.textContent = "Open Ollama, then run ollama pull qwen2.5:3b in Terminal if you have not downloaded a model yet.";
    } else if (!status.models.length) {
      modelHelp.textContent = "Ollama is running, but no model is installed. Run ollama pull qwen2.5:3b in Terminal.";
    } else {
      modelHelp.textContent = `Ready. Your local model is ${status.models.join(", ")}. Videos, transcripts, and exports stay on this Mac.`;
    }
  } catch {
    availableTools = false;
    ffmpegPill.textContent = "Unavailable";
    ffmpegPill.classList.add("bad");
    ollamaPill.textContent = "Unavailable";
    ollamaPill.classList.add("bad");
    modelSelect.replaceChildren(new Option("Start Barber first", ""));
    modelSelect.disabled = true;
  }
  updateAnalyzeButton();
}

function uploadFile(file) {
  clearError();
  if (!file) return;
  const extension = file.name.split(".").pop().toLowerCase();
  if (!["mp4", "mov", "m4v", "mkv", "webm", "avi"].includes(extension)) {
    showError("Choose an MP4, MOV, M4V, MKV, WebM, or AVI video.");
    return;
  }

  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  const player = document.querySelector("#video-player");
  player.src = previewUrl;
  document.querySelector("#video-name").textContent = file.name;
  document.querySelector("#video-preview").hidden = false;
  dropzone.hidden = true;
  uploadedVideo = null;
  updateAnalyzeButton();

  const track = document.querySelector("#upload-progress-track");
  const progress = document.querySelector("#upload-progress");
  const title = document.querySelector("#upload-title");
  const subtitle = document.querySelector("#upload-subtitle");
  track.hidden = false;
  title.textContent = "Copying video to Barber…";
  subtitle.textContent = `${(file.size / (1024 ** 3)).toFixed(2)} GB`;

  const xhr = new XMLHttpRequest();
  xhr.open("POST", `/api/upload?name=${encodeURIComponent(file.name)}`);
  xhr.setRequestHeader("Content-Type", "application/octet-stream");
  xhr.upload.addEventListener("progress", (event) => {
    if (event.lengthComputable) progress.style.width = `${Math.round((event.loaded / event.total) * 100)}%`;
  });
  xhr.addEventListener("load", () => {
    track.hidden = true;
    if (xhr.status < 200 || xhr.status >= 300) {
      const data = JSON.parse(xhr.responseText || "{}");
      showError(data.error || "Could not copy the video to Barber.");
      title.textContent = "Choose a video to get started";
      subtitle.textContent = "MP4, MOV, M4V, MKV, WebM, or AVI";
      dropzone.hidden = false;
      document.querySelector("#video-preview").hidden = true;
      return;
    }
    uploadedVideo = JSON.parse(xhr.responseText);
    document.querySelector("#video-name").textContent = `${uploadedVideo.name} — ready`;
    updateAnalyzeButton();
  });
  xhr.addEventListener("error", () => {
    track.hidden = true;
    showError("Video upload failed. Check that Barber is still running and try again.");
    dropzone.hidden = false;
    document.querySelector("#video-preview").hidden = true;
  });
  xhr.send(file);
}

function formatDuration(seconds) {
  const whole = Math.round(seconds);
  const minutes = Math.floor(whole / 60);
  const remainder = whole % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function renderClips(clips) {
  results.replaceChildren();
  for (const [index, clip] of clips.entries()) {
    const card = document.createElement("article");
    card.className = "clip-card";
    const header = document.createElement("div");
    header.className = "clip-card-head";

    const heading = document.createElement("div");
    const rank = document.createElement("span");
    rank.className = "clip-rank";
    rank.textContent = `CLIP ${String(index + 1).padStart(2, "0")} · ${formatDuration(clip.end - clip.start)}`;
    const title = document.createElement("h3");
    title.textContent = clip.title;
    heading.append(rank, title);

    const time = document.createElement("span");
    time.className = "clip-time";
    time.textContent = `${clip.start_time} → ${clip.end_time}`;
    header.append(heading, time);

    const hook = document.createElement("p");
    hook.innerHTML = "<strong>Hook</strong> ";
    hook.append(document.createTextNode(clip.hook));
    const reason = document.createElement("p");
    reason.innerHTML = "<strong>Why it works</strong> ";
    reason.append(document.createTextNode(clip.reason || "A complete moment with a clear payoff."));
    card.append(header, hook, reason);
    if (clip.edit_notes) {
      const notes = document.createElement("p");
      notes.innerHTML = "<strong>Edit notes</strong> ";
      notes.append(document.createTextNode(clip.edit_notes));
      card.append(notes);
    }

    const exportButton = document.createElement("button");
    exportButton.className = "export-button";
    exportButton.type = "button";
    exportButton.textContent = "Export MP4";
    const exportResult = document.createElement("span");
    exportResult.className = "export-result";
    exportResult.hidden = true;
    exportButton.addEventListener("click", () => exportClip(clip, exportButton, exportResult));
    card.append(exportButton, exportResult);
    results.append(card);
  }
}

async function analyze() {
  clearError();
  results.replaceChildren();
  analyzeButton.disabled = true;
  analyzeButton.querySelector("span:first-child").textContent = "Finding moments…";
  try {
    const data = await requestJson("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_id: uploadedVideo.id,
        transcript: transcriptInput.value,
        model: modelSelect.value,
      }),
    });
    renderClips(data.clips);
    if (!data.clips.length) showError("No strong clip ideas were found. Try a transcript with more context.");
  } catch (error) {
    showError(error.message);
  } finally {
    analyzeButton.querySelector("span:first-child").textContent = "Find clip ideas";
    updateAnalyzeButton();
  }
}

async function exportClip(clip, button, result) {
  clearError();
  button.disabled = true;
  button.textContent = "Exporting…";
  try {
    const data = await requestJson("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_id: uploadedVideo.id,
        start: clip.start,
        end: clip.end,
        title: clip.title,
      }),
    });
    result.replaceChildren();
    result.append(document.createTextNode(`Saved to ${data.path}. `));
    const download = document.createElement("a");
    download.href = data.download_url;
    download.textContent = "Download";
    result.append(download);
    result.hidden = false;
  } catch (error) {
    showError(error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Export MP4";
  }
}

fileInput.addEventListener("change", (event) => uploadFile(event.target.files[0]));
document.querySelector("#refresh-status").addEventListener("click", refreshStatus);
document.querySelector("#change-video").addEventListener("click", () => {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  uploadedVideo = null;
  fileInput.value = "";
  document.querySelector("#video-preview").hidden = true;
  dropzone.hidden = false;
  results.replaceChildren();
  updateAnalyzeButton();
});
transcriptInput.addEventListener("input", () => {
  document.querySelector("#transcript-count").textContent = `${transcriptInput.value.length.toLocaleString()} / 24,000`;
  updateAnalyzeButton();
});
analyzeButton.addEventListener("click", analyze);
for (const eventName of ["dragenter", "dragover"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("drag-over");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("drag-over");
  });
}
dropzone.addEventListener("drop", (event) => uploadFile(event.dataTransfer.files[0]));

refreshStatus();
