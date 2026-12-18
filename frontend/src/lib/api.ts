import type {
  AnalyzeResponse,
  AvailableMediaFormat,
  DownloadJobCreated,
  DownloadJobState,
  DownloadRequest,
  DownloadResult,
  MediaInfo,
} from "@/types/media";

export type ApiErrorKind =
  | "invalid-request"
  | "invalid-url"
  | "limit"
  | "unavailable"
  | "unexpected";

export class ApiRequestError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

const configuredApiUrl = new URL(
  process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:8000",
);
if (
  configuredApiUrl.protocol !== "http:" &&
  configuredApiUrl.protocol !== "https:"
) {
  throw new Error("NEXT_PUBLIC_API_URL must use HTTP or HTTPS.");
}
const API_BASE_URL = configuredApiUrl.toString().replace(/\/+$/, "");

const DOWNLOAD_JOB_STATUSES = new Set([
  "queued",
  "downloading",
  "processing",
  "ready",
  "failed",
  "cancelled",
]);

function isAnalyzeResponse(value: unknown): value is AnalyzeResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    candidate.success === true &&
    (candidate.platform === "youtube" ||
      candidate.platform === "tiktok" ||
      candidate.platform === "instagram" ||
      candidate.platform === "twitter") &&
    isMediaInfo(candidate.media)
  );
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function isAvailableMediaFormat(value: unknown): value is AvailableMediaFormat {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.format_id === "string" &&
    (candidate.type === "video" || candidate.type === "audio") &&
    isNullableString(candidate.extension) &&
    isNullableNumber(candidate.quality) &&
    isNullableNumber(candidate.fps) &&
    isNullableNumber(candidate.bitrate) &&
    isNullableNumber(candidate.filesize)
  );
}

function isMediaInfo(value: unknown): value is MediaInfo {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    isNullableString(candidate.author) &&
    isNullableNumber(candidate.duration) &&
    isNullableString(candidate.thumbnail) &&
    typeof candidate.original_url === "string" &&
    Array.isArray(candidate.qualities) &&
    candidate.qualities.every(
      (quality) => typeof quality === "number" && Number.isFinite(quality),
    ) &&
    Array.isArray(candidate.formats) &&
    candidate.formats.every(isAvailableMediaFormat)
  );
}

function isDownloadJobCreated(value: unknown): value is DownloadJobCreated {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate.job_id === "string" && candidate.status === "queued";
}

function isDownloadJobState(value: unknown): value is DownloadJobState {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.job_id === "string" &&
    (candidate.platform === "youtube" ||
      candidate.platform === "tiktok" ||
      candidate.platform === "instagram" ||
      candidate.platform === "twitter") &&
    typeof candidate.status === "string" &&
    DOWNLOAD_JOB_STATUSES.has(candidate.status) &&
    typeof candidate.stage === "string" &&
    isNullableNumber(candidate.progress) &&
    isNullableNumber(candidate.downloaded_bytes) &&
    isNullableNumber(candidate.total_bytes) &&
    isNullableNumber(candidate.speed) &&
    isNullableNumber(candidate.eta) &&
    isNullableString(candidate.filename) &&
    (candidate.mime_type === null ||
      candidate.mime_type === "video/mp4" ||
      candidate.mime_type === "audio/mpeg") &&
    isNullableString(candidate.error) &&
    typeof candidate.created_at === "string" &&
    isNullableString(candidate.completed_at)
  );
}

async function readErrorDetail(response: Response): Promise<string | null> {
  try {
    const payload: unknown = await response.json();

    if (typeof payload !== "object" || payload === null) {
      return null;
    }

    const detail = (payload as Record<string, unknown>).detail;
    return typeof detail === "string" ? detail : null;
  } catch {
    return null;
  }
}

function errorFromResponse(response: Response, detail: string | null) {
  if (response.status === 413 || response.status === 429) {
    return new ApiRequestError(
      "limit",
      detail ??
        (response.status === 429
          ? "Muitas solicitações. Aguarde um momento e tente novamente."
          : "Esse vídeo passa do limite atual do Pulldown."),
    );
  }

  if (response.status === 400 || response.status === 422) {
    return new ApiRequestError(
      "invalid-request",
      detail ?? "Confira o link e as opções selecionadas.",
    );
  }

  if ([403, 404, 502, 503].includes(response.status)) {
    return new ApiRequestError(
      "unavailable",
      detail ?? "O vídeo não pôde ser processado neste momento.",
    );
  }

  return new ApiRequestError(
    "unexpected",
    detail ?? "Algo não saiu como esperado. Tente novamente em instantes.",
  );
}

function safeFilename(value: string, fallback: string): string {
  const leafName = value.split(/[\\/]/).at(-1) ?? "";
  const cleaned = leafName
    .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);

  return cleaned || fallback;
}


export async function analyzeMedia(url: string): Promise<AnalyzeResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 30_000);
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });
  } catch {
    throw new ApiRequestError(
      "unavailable",
      "Não foi possível falar com a API. Verifique se o backend está em execução.",
    );
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const detail = await readErrorDetail(response);

    if (response.status === 400 || response.status === 422) {
      throw new ApiRequestError(
        "invalid-url",
        detail ?? "Esse link não parece válido. Confira o endereço e tente novamente.",
      );
    }

    if (response.status === 429) {
      throw new ApiRequestError(
        "limit",
        detail ?? "Muitas solicitações. Aguarde um momento e tente novamente.",
      );
    }

    if ([403, 404, 502, 503].includes(response.status)) {
      throw new ApiRequestError(
        "unavailable",
        detail ?? "O vídeo não pôde ser analisado neste momento.",
      );
    }

    throw new ApiRequestError(
      "unexpected",
      detail ?? "Algo não saiu como esperado. Tente novamente em instantes.",
    );
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch {
    throw new ApiRequestError(
      "unexpected",
      "A API retornou uma resposta que não pôde ser lida.",
    );
  }

  if (!isAnalyzeResponse(payload)) {
    throw new ApiRequestError(
      "unexpected",
      "A API retornou uma resposta inesperada.",
    );
  }

  return payload;
}

export async function createDownloadJob(
  request: DownloadRequest,
): Promise<DownloadJobCreated> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/download/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    throw new ApiRequestError(
      "unavailable",
      "Não foi possível criar o download. Verifique a conexão e o backend.",
    );
  }

  if (!response.ok) {
    throw errorFromResponse(response, await readErrorDetail(response));
  }

  const payload: unknown = await response.json();
  if (!isDownloadJobCreated(payload)) {
    throw new ApiRequestError("unexpected", "A API retornou um job inválido.");
  }
  return payload;
}

const MAX_SSE_RECONNECT_ATTEMPTS = 5;

interface DownloadJobEventHandlers {
  onUpdate: (state: DownloadJobState) => void;
  onConnectionError: () => void;
}

export function subscribeToDownloadJob(
  jobId: string,
  handlers: DownloadJobEventHandlers,
): EventSource {
  const source = new EventSource(
    `${API_BASE_URL}/api/download/jobs/${encodeURIComponent(jobId)}/events`,
  );
  // EventSource reconnects on its own after transient drops (mobile network
  // changes, proxy restarts). Only give up after several consecutive failed
  // attempts, or when the browser itself stops retrying (e.g. HTTP 404).
  let consecutiveFailures = 0;

  const handleMessage = (event: Event) => {
    if (!(event instanceof MessageEvent) || typeof event.data !== "string") {
      handlers.onConnectionError();
      return;
    }
    consecutiveFailures = 0;
    try {
      const payload: unknown = JSON.parse(event.data);
      if (!isDownloadJobState(payload)) {
        throw new Error("Invalid job event");
      }
      handlers.onUpdate(payload);
    } catch {
      handlers.onConnectionError();
    }
  };

  source.addEventListener("open", () => {
    consecutiveFailures = 0;
  });
  source.addEventListener("progress", handleMessage);
  source.addEventListener("ready", handleMessage);
  source.addEventListener("cancelled", handleMessage);
  source.addEventListener("error", (event) => {
    if (event instanceof MessageEvent && typeof event.data === "string" && event.data) {
      handleMessage(event);
      return;
    }
    consecutiveFailures += 1;
    if (
      source.readyState === EventSource.CLOSED ||
      consecutiveFailures > MAX_SSE_RECONNECT_ATTEMPTS
    ) {
      handlers.onConnectionError();
    }
  });

  return source;
}

export async function cancelDownloadJob(jobId: string): Promise<DownloadJobState> {
  let response: Response;
  try {
    response = await fetch(
      `${API_BASE_URL}/api/download/jobs/${encodeURIComponent(jobId)}`,
      { method: "DELETE" },
    );
  } catch {
    throw new ApiRequestError(
      "unavailable",
      "Não foi possível cancelar o download. Tente novamente.",
    );
  }

  if (!response.ok) {
    throw errorFromResponse(response, await readErrorDetail(response));
  }
  const payload: unknown = await response.json();
  if (!isDownloadJobState(payload)) {
    throw new ApiRequestError("unexpected", "A API retornou um estado inválido.");
  }
  return payload;
}

/**
 * Hands the ready file to the browser's own download manager.
 *
 * The API answers with `Content-Disposition: attachment`, so navigating to the
 * file URL starts a native download without leaving the page and without
 * buffering the whole file (up to the backend size limit) in JavaScript memory.
 * The download also shows real progress in the browser's download UI.
 */
export function startJobFileDownload(
  job: DownloadJobState,
  format: "mp4" | "mp3",
  fallbackTitle: string,
): DownloadResult {
  const fallbackStem =
    fallbackTitle || (format === "mp3" ? "pulldown-audio" : "pulldown-video");
  const filename = safeFilename(
    job.filename ?? `${fallbackStem}.${format}`,
    `pulldown-${format === "mp3" ? "audio" : "video"}.${format}`,
  );

  const link = document.createElement("a");
  link.href = `${API_BASE_URL}/api/download/jobs/${encodeURIComponent(job.job_id)}/file`;
  link.rel = "noopener";
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  link.remove();

  return { filename };
}

/** Read newline-delimited status records followed by the exact media bytes. */
export async function streamDownload(
  request: DownloadRequest,
  signal: AbortSignal,
  onUpdate: (state: DownloadJobState) => void,
): Promise<DownloadResult> {
  const response = await fetch(`${API_BASE_URL}/api/download/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok) throw errorFromResponse(response, await readErrorDetail(response));
  const reader = response.body?.getReader();
  const incomplete = new ApiRequestError(
    "unavailable",
    "A transferência foi interrompida. Tenta de novo com uma qualidade menor.",
  );
  if (!reader) throw incomplete;

  const decoder = new TextDecoder();
  let line = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw incomplete;
      let offset = 0;
      while (offset < value.length) {
        const end = value.indexOf(10, offset);
        if (end === -1) {
          line += decoder.decode(value.subarray(offset), { stream: true });
          if (line.length > 65536) throw incomplete;
          break;
        }
        line += decoder.decode(value.subarray(offset, end));
        offset = end + 1;
        const state: unknown = JSON.parse(line);
        line = "";
        if (!isDownloadJobState(state)) throw incomplete;
        if (state.status === "failed" || state.status === "cancelled") {
          throw new ApiRequestError("unavailable", state.error || "Download cancelado.");
        }
        if (state.status !== "ready") {
          onUpdate(state);
          continue;
        }

        const size = "file_size" in state ? state.file_size : null;
        if (typeof size !== "number" || !Number.isSafeInteger(size) || size <= 0) {
          throw incomplete;
        }
        onUpdate({ ...state, status: "processing", stage: "Finalizing download" });
        const media = new ReadableStream<Uint8Array>({
          start(controller) {
            if (offset < value.length) controller.enqueue(value.subarray(offset));
          },
          async pull(controller) {
            const chunk = await reader.read();
            if (chunk.done) controller.close();
            else controller.enqueue(chunk.value);
          },
        });
        const blob = await new Response(media, {
          headers: { "Content-Type": state.mime_type ?? "application/octet-stream" },
        }).blob();
        if (blob.size !== size || signal.aborted) throw incomplete;
        const filename = safeFilename(state.filename ?? "", `pulldown.${request.format}`);
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
        return { filename };
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}
