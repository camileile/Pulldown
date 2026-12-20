// Pulldown service worker: context menus, the download job lifecycle and the
// hand-off of finished files to the browser's download manager.
//
// The transfer itself runs in an offscreen document (offscreen.js): service
// workers can be stopped after 30 s idle and cannot create blob: URLs, while
// the offscreen document stays alive until the file is saved.

import { MSG, detectPlatform, getSettings, safeFilename } from "./lib/shared.js";

const MENU_PAGE = "pulldown-page";
const MENU_LINK = "pulldown-link";
const ACTIVE = new Set(["queued", "downloading", "processing"]);

// Pages where the current tab *is* a video, and links that point to one.
const VIDEO_PAGE_PATTERNS = [
  "*://*.youtube.com/watch*",
  "*://*.youtube.com/shorts/*",
  "*://youtu.be/*",
  "*://*.tiktok.com/*",
  "*://*.instagram.com/reel/*",
  "*://*.instagram.com/reels/*",
  "*://*.instagram.com/p/*",
  "*://*.x.com/*/status/*",
  "*://*.twitter.com/*/status/*",
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_PAGE,
      title: "Baixar este vídeo com Pulldown",
      contexts: ["page", "video", "frame"],
      documentUrlPatterns: VIDEO_PAGE_PATTERNS,
    });
    chrome.contextMenus.create({
      id: MENU_LINK,
      title: "Baixar o vídeo deste link com Pulldown",
      contexts: ["link"],
      targetUrlPatterns: VIDEO_PAGE_PATTERNS,
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const url = info.menuItemId === MENU_LINK ? info.linkUrl : info.pageUrl ?? tab?.url;
  if (!url || !detectPlatform(url)) return;
  void openPopupWith(url, tab?.windowId);
});

/** Opens the action popup with a link ready to analyze. */
async function openPopupWith(url, windowId) {
  await chrome.storage.session.set({ pendingUrl: url });
  try {
    // Chrome 127+: opens the toolbar popup from the context-menu click.
    await chrome.action.openPopup(windowId ? { windowId } : undefined);
  } catch {
    // Older browsers, or the toolbar is hidden: open the same page in a window.
    await chrome.windows.create({
      url: chrome.runtime.getURL("popup.html?window=1"),
      type: "popup",
      width: 400,
      height: 660,
    });
  }
}

// ---------- Job state (mirrored into storage for the popup) ----------

// Updates arrive as separate messages; apply them one at a time so a slow
// read-modify-write never overwrites a newer state.
let queue = Promise.resolve();
function serial(task) {
  queue = queue.then(task, task);
  return queue;
}

async function getJob() {
  const { job } = await chrome.storage.session.get("job");
  return job ?? null;
}

async function setJob(job) {
  await chrome.storage.session.set({ job });
  await updateBadge(job);
}

async function updateBadge(job) {
  let text = "";
  let color = "#0045DE";
  if (job && ACTIVE.has(job.status)) {
    text = typeof job.progress === "number" ? `${Math.round(job.progress)}` : "…";
  } else if (job?.status === "saved") {
    text = "✓";
    color = "#0F7A45";
  } else if (job?.status === "error") {
    text = "!";
    color = "#C22A2A";
  }
  await chrome.action.setBadgeBackgroundColor({ color });
  await chrome.action.setBadgeTextColor?.({ color: "#FFFFFF" });
  await chrome.action.setBadgeText({ text });
}

// ---------- Offscreen document ----------

async function hasOffscreen() {
  const contexts = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
  return contexts.length > 0;
}

async function ensureOffscreen() {
  if (await hasOffscreen()) return;
  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["BLOBS"],
    justification: "Receive the downloaded media and hand it to the download manager.",
  });
}

async function closeOffscreen() {
  if (await hasOffscreen()) await chrome.offscreen.closeDocument();
}

/**
 * The document may still be loading right after creation, so retry until it
 * acknowledges with { ok: true } (only the offscreen document answers RUN).
 */
async function sendToOffscreen(message) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      const response = await chrome.runtime.sendMessage(message);
      if (response?.ok) return response;
    } catch {
      // No receiver yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Offscreen document did not respond.");
}

// ---------- Actions ----------

async function startDownload({ request, title, platform }) {
  const current = await getJob();
  if (current && ACTIVE.has(current.status)) {
    return { ok: false, error: "Já tem um download em andamento. Espera terminar ou cancela." };
  }

  const { apiUrl } = await getSettings();
  const id = crypto.randomUUID();
  await setJob({
    id,
    title,
    platform,
    format: request.format,
    status: "queued",
    stage: "Preparing",
    progress: null,
    startedAt: Date.now(),
  });
  try {
    await ensureOffscreen();
    await sendToOffscreen({ type: MSG.RUN, id, apiUrl, request });
  } catch {
    await setJob({ ...(await getJob()), status: "error", error: "Não deu para começar o download. Tenta de novo." });
    return { ok: false, error: "Não deu para começar o download. Tenta de novo." };
  }
  return { ok: true, id };
}

async function cancelDownload() {
  const job = await getJob();
  if (!job || !ACTIVE.has(job.status)) return;
  await chrome.runtime.sendMessage({ type: MSG.ABORT, id: job.id }).catch(() => undefined);
  await setJob({ ...job, status: "cancelled", progress: null });
  await closeOffscreen();
}

async function applyProgress({ id, state }) {
  const job = await getJob();
  if (!job || job.id !== id || !ACTIVE.has(job.status)) return;
  await setJob({
    ...job,
    status: state.status,
    stage: state.stage,
    progress: typeof state.progress === "number" ? state.progress : null,
    downloadedBytes: state.downloaded_bytes ?? null,
    totalBytes: state.total_bytes ?? null,
    speed: state.speed ?? null,
    eta: state.eta ?? null,
  });
}

async function saveFile({ id, url, filename: suggested }) {
  const job = await getJob();
  if (!job || job.id !== id || !ACTIVE.has(job.status)) {
    await chrome.runtime.sendMessage({ type: MSG.REVOKE, url }).catch(() => undefined);
    return;
  }
  const filename = safeFilename(suggested, `pulldown.${job.format}`);
  try {
    const downloadId = await chrome.downloads.download({ url, filename, conflictAction: "uniquify" });
    await setJob({ ...job, status: "saved", filename, progress: 100, downloadId, blobUrl: url });
  } catch {
    await chrome.runtime.sendMessage({ type: MSG.REVOKE, url }).catch(() => undefined);
    await setJob({ ...job, status: "error", error: "O navegador não salvou o arquivo. Tenta de novo." });
    await closeOffscreen();
  }
}

async function failJob({ id, error }) {
  const job = await getJob();
  if (!job || job.id !== id || !ACTIVE.has(job.status)) return;
  await setJob({ ...job, status: "error", error, progress: null });
  await closeOffscreen();
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  switch (message?.type) {
    case MSG.START:
      serial(() => startDownload(message)).then(sendResponse, (error) =>
        sendResponse({ ok: false, error: "Não deu para começar o download. Tenta de novo." }),
      );
      return true;
    case MSG.CANCEL:
      serial(cancelDownload).then(() => sendResponse({ ok: true }));
      return true;
    case MSG.PROGRESS:
      void serial(() => applyProgress(message));
      return false;
    case MSG.FILE:
      void serial(() => saveFile(message));
      return false;
    case MSG.ERROR:
      void serial(() => failJob(message));
      return false;
    default:
      return false;
  }
});

// Only our own download matters here; ignore the user's other downloads.
chrome.downloads.onChanged.addListener((delta) => {
  const state = delta.state?.current;
  if (state !== "complete" && state !== "interrupted") return;
  void serial(async () => {
    const job = await getJob();
    if (!job || job.downloadId !== delta.id) return;
    if (job.blobUrl) {
      await chrome.runtime.sendMessage({ type: MSG.REVOKE, url: job.blobUrl }).catch(() => undefined);
    }
    await setJob({
      ...job,
      blobUrl: null,
      ...(state === "interrupted"
        ? { status: "error", error: "O download foi interrompido pelo navegador." }
        : {}),
    });
    await closeOffscreen();
  });
});
