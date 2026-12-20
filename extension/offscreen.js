// Offscreen document: runs POST /api/download/stream and turns the response
// into a blob: URL for chrome.downloads. The stream carries JSON lines with
// the job state until a "ready" line with file_size, then exactly that many
// bytes of media (see backend/app/api/routes.py, stream_download).

import { MSG } from "./lib/shared.js";

const MAX_LINE = 65_536;
const PROGRESS_INTERVAL_MS = 250;
const controllers = new Map();

class StreamError extends Error {}

function send(message) {
  return chrome.runtime.sendMessage(message).catch(() => undefined);
}

async function errorDetail(response) {
  try {
    const payload = await response.json();
    if (payload && typeof payload.detail === "string") return payload.detail;
  } catch {
    // Not JSON: fall through to the generic message.
  }
  if (response.status === 429) return "Muitos pedidos seguidos. Espera um pouco e tenta de novo.";
  if (response.status === 413) return "Esse vídeo passa do limite atual do Pulldown.";
  return "O servidor não conseguiu preparar esse arquivo agora. Tenta de novo.";
}

function isState(value) {
  return value !== null && typeof value === "object" && typeof value.status === "string";
}

async function run({ id, apiUrl, request }) {
  const controller = new AbortController();
  controllers.set(id, controller);
  let lastSent = 0;
  const progress = (state, force = false) => {
    const now = Date.now();
    if (!force && now - lastSent < PROGRESS_INTERVAL_MS) return;
    lastSent = now;
    void send({ type: MSG.PROGRESS, id, state });
  };

  try {
    let response;
    try {
      response = await fetch(`${apiUrl}/api/download/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
    } catch (error) {
      if (controller.signal.aborted) return;
      throw new StreamError("Não deu para falar com o servidor do Pulldown. Confere a conexão.");
    }
    if (!response.ok) throw new StreamError(await errorDetail(response));

    const reader = response.body?.getReader();
    const interrupted = new StreamError(
      "A transferência foi interrompida. Tenta de novo, de preferência com uma qualidade menor.",
    );
    if (!reader) throw interrupted;

    const decoder = new TextDecoder();
    let line = "";
    let lastStatus = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw interrupted;
      let offset = 0;
      while (offset < value.length) {
        const end = value.indexOf(10, offset);
        if (end === -1) {
          line += decoder.decode(value.subarray(offset), { stream: true });
          if (line.length > MAX_LINE) throw interrupted;
          break;
        }
        line += decoder.decode(value.subarray(offset, end));
        offset = end + 1;
        const state = JSON.parse(line);
        line = "";
        if (!isState(state)) throw interrupted;
        if (state.status === "failed" || state.status === "cancelled") {
          throw new StreamError(state.error || "O download não terminou. Tenta de novo.");
        }
        if (state.status !== "ready") {
          progress(state, state.status !== lastStatus);
          lastStatus = state.status;
          continue;
        }

        // Ready: the rest of the stream is the file itself.
        const size = state.file_size;
        if (typeof size !== "number" || !Number.isSafeInteger(size) || size <= 0) throw interrupted;
        const chunks = [];
        let received = 0;
        const take = (bytes) => {
          chunks.push(bytes);
          received += bytes.length;
          progress({
            status: "processing",
            stage: "Transferring",
            progress: Math.min(100, (received / size) * 100),
            downloaded_bytes: received,
            total_bytes: size,
          });
        };
        if (offset < value.length) take(value.slice(offset));
        while (received < size) {
          const chunk = await reader.read();
          if (chunk.done) break;
          take(chunk.value);
        }
        if (received !== size || controller.signal.aborted) throw interrupted;

        const blob = new Blob(chunks, { type: state.mime_type || "application/octet-stream" });
        const url = URL.createObjectURL(blob);
        await send({ type: MSG.FILE, id, url, filename: state.filename });
        return;
      }
    }
  } catch (error) {
    if (controller.signal.aborted) return;
    const message =
      error instanceof StreamError
        ? error.message
        : "A transferência foi interrompida. Tenta de novo.";
    await send({ type: MSG.ERROR, id, error: message });
  } finally {
    controllers.delete(id);
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === MSG.RUN) {
    void run(message);
    sendResponse({ ok: true });
    return false;
  }
  if (message?.type === MSG.ABORT) {
    controllers.get(message.id)?.abort();
    sendResponse({ ok: true });
    return false;
  }
  if (message?.type === MSG.REVOKE && typeof message.url === "string") {
    URL.revokeObjectURL(message.url);
    sendResponse({ ok: true });
    return false;
  }
  return false;
});
