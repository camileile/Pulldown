// Pulldown popup: paste a link (or arrive from the context menu), analyze it,
// pick format and quality, and hand the download to the service worker.
// All page text is set with textContent; nothing from the network is parsed
// as HTML.

import {
  MSG,
  PLATFORM_LABELS,
  STAGE_LABELS,
  detectPlatform,
  formatBytes,
  formatDuration,
  formatEta,
  getSettings,
} from "./lib/shared.js";

const MP3_BITRATES = [128, 192, 256, 320];
const ACTIVE = new Set(["queued", "downloading", "processing"]);
const TICKS = 32;

const $ = (id) => document.getElementById(id);
const els = {
  form: $("form"),
  url: $("url"),
  pull: $("pull"),
  notice: $("notice"),
  skeleton: $("skeleton"),
  media: $("media"),
  thumb: $("thumb"),
  duration: $("duration"),
  platform: $("platform"),
  title: $("title"),
  author: $("author"),
  quality: $("quality"),
  qualityLabel: $("quality-label"),
  mp3Hint: $("mp3-hint"),
  download: $("download"),
  downloadLabel: $("download-label"),
  job: $("job"),
};

let settings = null;
let media = null;
let platform = null;
let analyzing = false;

// ---------- Small DOM helpers ----------

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

function showNotice(tone, word, text) {
  els.notice.replaceChildren(el("p", {}, word ? el("strong", { text: word }) : null, text));
  els.notice.className = `notice ${tone}`;
  els.notice.setAttribute("role", tone === "danger" ? "alert" : "status");
  els.notice.hidden = false;
}

function clearNotice() {
  els.notice.hidden = true;
}

function format() {
  return document.querySelector('input[name="format"]:checked')?.value ?? "mp4";
}

// ---------- API ----------

async function apiError(response) {
  try {
    const payload = await response.json();
    if (payload && typeof payload.detail === "string") return payload.detail;
  } catch {
    // Not JSON.
  }
  if (response.status === 429) return "Muitos pedidos seguidos. Espera um pouco e tenta de novo.";
  return "O servidor não conseguiu ler esse link agora. Tenta de novo.";
}

function isMedia(value) {
  return (
    value &&
    typeof value.title === "string" &&
    typeof value.original_url === "string" &&
    Array.isArray(value.qualities) &&
    Array.isArray(value.formats)
  );
}

async function analyze(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const response = await fetch(`${settings.apiUrl}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(await apiError(response));
    const payload = await response.json();
    if (!payload?.success || !isMedia(payload.media)) {
      throw new Error("O servidor respondeu algo inesperado. Tenta de novo.");
    }
    return payload;
  } catch (error) {
    if (error.name === "AbortError" || error instanceof TypeError) {
      throw new Error("Não deu para falar com o servidor do Pulldown. Confere a conexão.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// ---------- Analyze flow ----------

async function handleSubmit(event) {
  event?.preventDefault();
  if (analyzing) return;
  const url = els.url.value.trim();
  if (!url) {
    showNotice("danger", "Não deu.", "Cola um link primeiro.");
    els.url.focus();
    return;
  }
  if (!detectPlatform(url)) {
    showNotice("danger", "Não deu.", "Esse link não é do YouTube, TikTok, Instagram ou X.");
    return;
  }

  analyzing = true;
  clearNotice();
  media = null;
  els.media.hidden = true;
  els.pull.className = "btn btn-primary";
  els.skeleton.hidden = false;
  els.pull.disabled = true;
  els.pull.lastElementChild.textContent = "Lendo...";

  try {
    const result = await analyze(url);
    media = result.media;
    platform = result.platform;
    renderMedia();
  } catch (error) {
    showNotice("danger", "Não deu.", error.message);
  } finally {
    analyzing = false;
    els.skeleton.hidden = true;
    els.pull.disabled = false;
    els.pull.lastElementChild.textContent = "Puxar";
  }
}

function renderMedia() {
  const hasAudio = media.formats.some((item) => item.type === "audio");
  els.thumb.hidden = !media.thumbnail;
  if (media.thumbnail) {
    els.thumb.src = media.thumbnail;
    els.thumb.alt = `Miniatura de ${media.title}`;
  }
  const duration = formatDuration(media.duration);
  els.duration.hidden = !duration;
  els.duration.textContent = duration ?? "";
  els.platform.textContent = PLATFORM_LABELS[platform] ?? platform;
  els.title.textContent = media.title;
  els.author.textContent = media.author ?? "";
  els.author.hidden = !media.author;

  const mp3 = document.querySelector('input[name="format"][value="mp3"]');
  mp3.disabled = !hasAudio;
  els.mp3Hint.textContent = hasAudio ? "Áudio" : "Sem áudio";
  if (!hasAudio) document.querySelector('input[name="format"][value="mp4"]').checked = true;

  renderQualityOptions();
  els.media.hidden = false;
  // One blue action per screen: once there is a result, "Baixar" leads.
  els.pull.className = "btn btn-quiet";
}

function renderQualityOptions() {
  const isMp3 = format() === "mp3";
  els.qualityLabel.textContent = isMp3 ? "Bitrate" : "Qualidade";
  const options = isMp3
    ? MP3_BITRATES.map((bitrate) => el("option", { value: String(bitrate), text: `${bitrate} kbps` }))
    : media.qualities.map((height, index) =>
        el("option", { value: String(height), text: index === 0 ? `Melhor (${height}p)` : `${height}p` }),
      );
  els.quality.replaceChildren(...options);
  if (isMp3) els.quality.value = "192";
  els.downloadLabel.textContent = isMp3 ? "Baixar MP3" : "Baixar MP4";
  updateDownloadButton();
}

async function updateDownloadButton() {
  const { job } = await chrome.storage.session.get("job");
  const busy = job && ACTIVE.has(job.status);
  const noQuality = format() === "mp4" && (!media || media.qualities.length === 0);
  els.download.disabled = Boolean(busy) || noQuality;
}

async function handleDownload() {
  if (!media) return;
  const isMp3 = format() === "mp3";
  const value = Number.parseInt(els.quality.value, 10);
  const request = isMp3
    ? { url: media.original_url, format: "mp3", audio_quality: value }
    : { url: media.original_url, format: "mp4", quality: value };

  els.download.disabled = true;
  clearNotice();
  const response = await chrome.runtime.sendMessage({
    type: MSG.START,
    request,
    title: media.title,
    platform,
  });
  if (!response?.ok) {
    showNotice("danger", "Não deu.", response?.error ?? "Não deu para começar o download. Tenta de novo.");
    els.download.disabled = false;
  }
}

// ---------- Job panel ----------

function renderJob(job) {
  if (!job) {
    els.job.hidden = true;
    els.job.replaceChildren();
    void updateDownloadButton();
    return;
  }

  const active = ACTIVE.has(job.status);
  const progress = typeof job.progress === "number" ? Math.max(0, Math.min(100, job.progress)) : null;
  const head = el(
    "div",
    { class: "job-head" },
    el("span", { class: "overline muted", text: `${PLATFORM_LABELS[job.platform] ?? ""} · ${job.format?.toUpperCase() ?? ""}` }),
  );
  const title = el("p", { class: "heading", text: job.title ?? "Download" });
  const parts = [head, title];

  if (active) {
    const ticks = el("div", { class: "ticks" });
    const done = progress === null ? 0 : Math.round((progress / 100) * TICKS);
    for (let index = 0; index < TICKS; index += 1) {
      const tick = el("i", index < done ? { class: "on" } : {});
      if (progress === null) tick.style.animationDelay = `${(index % 8) * 0.12}s`;
      ticks.append(tick);
    }
    if (progress !== null) {
      const needle = el("span", { class: "needle" });
      needle.style.left = `${progress}%`;
      ticks.append(needle);
    }
    const stage = STAGE_LABELS[job.stage] ?? job.stage ?? "Preparando";
    const meta = el("div", { class: "meta data" });
    meta.append(el("strong", { text: progress === null ? stage : `${Math.round(progress)}%` }));
    if (progress !== null) meta.append(el("span", { text: stage }));
    const bytes = formatBytes(job.downloadedBytes);
    const total = formatBytes(job.totalBytes);
    if (bytes) meta.append(el("span", { text: total ? `${bytes} de ${total}` : bytes }));
    const speed = formatBytes(job.speed);
    if (speed) meta.append(el("span", { text: `${speed}/s` }));
    const eta = formatEta(job.eta);
    if (eta) meta.append(el("span", { text: `faltam ${eta}` }));

    const cancel = el("button", { class: "btn btn-secondary", type: "button", text: "Cancelar" });
    cancel.addEventListener("click", async () => {
      cancel.disabled = true;
      cancel.textContent = "Cancelando...";
      await chrome.runtime.sendMessage({ type: MSG.CANCEL });
    });
    const wrap = el("div", { class: progress === null ? "busy" : "" }, ticks);
    parts.push(wrap, meta, el("div", { class: "job-actions" }, cancel));
  } else {
    const dismiss = el("button", { class: "btn btn-quiet", type: "button", text: "Fechar" });
    dismiss.addEventListener("click", () => chrome.storage.session.remove("job"));
    const actions = el("div", { class: "job-actions" });

    if (job.status === "saved") {
      parts.push(
        el("div", { class: "notice success" }, el("p", {}, el("strong", { text: "Pronto." }), `${job.filename ?? "O arquivo"} foi para os downloads.`)),
      );
      if (typeof job.downloadId === "number") {
        const show = el("button", { class: "btn btn-secondary", type: "button", text: "Mostrar na pasta" });
        show.addEventListener("click", () => chrome.downloads.show(job.downloadId));
        actions.append(show);
      }
    } else if (job.status === "cancelled") {
      parts.push(el("div", { class: "notice warning" }, el("p", {}, el("strong", { text: "Atenção." }), "Download cancelado.")));
    } else {
      parts.push(
        el("div", { class: "notice danger" }, el("p", {}, el("strong", { text: "Não deu." }), job.error ?? "O download não terminou. Tenta de novo.")),
      );
    }
    actions.append(dismiss);
    parts.push(actions);
  }

  els.job.replaceChildren(...parts);
  els.job.hidden = false;
  void updateDownloadButton();
}

// ---------- Start-up ----------

async function prefillUrl() {
  // 1. Arrived from the context menu.
  const { pendingUrl } = await chrome.storage.session.get("pendingUrl");
  if (pendingUrl) {
    await chrome.storage.session.remove("pendingUrl");
    els.url.value = pendingUrl;
    return true;
  }
  // 2. The current tab is a supported video page (activeTab grants its URL).
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url && detectPlatform(tab.url)) els.url.value = tab.url;
  } catch {
    // No tab access (e.g. opened as a window): leave the field empty.
  }
  return false;
}

async function init() {
  if (new URLSearchParams(location.search).has("window")) document.body.classList.add("windowed");
  settings = await getSettings();
  $("site-link").href = settings.siteUrl;
  $("support-link").href = `${settings.siteUrl}/#apoiar`;
  $("options-link").addEventListener("click", (event) => {
    event.preventDefault();
    chrome.runtime.openOptionsPage();
  });

  els.form.addEventListener("submit", handleSubmit);
  els.download.addEventListener("click", handleDownload);
  for (const radio of document.querySelectorAll('input[name="format"]')) {
    radio.addEventListener("change", () => media && renderQualityOptions());
  }
  els.url.addEventListener("input", clearNotice);

  const { job } = await chrome.storage.session.get("job");
  renderJob(job ?? null);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "session" && "job" in changes) renderJob(changes.job.newValue ?? null);
  });

  const fromMenu = await prefillUrl();
  if (fromMenu) void handleSubmit();
  else els.url.focus();
}

void init();
