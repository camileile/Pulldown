"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { DownloadProgress } from "@/components/download-progress";
import { PullIcon } from "@/components/icons";
import { MediaPreview } from "@/components/media-preview";
import { Notice, type NoticeTone } from "@/components/notice";
import {
  analyzeMedia,
  ApiRequestError,
  cancelDownloadJob,
  createDownloadJob,
  startJobFileDownload,
  streamDownload,
  subscribeToDownloadJob,
} from "@/lib/api";
import type {
  AudioQuality,
  DownloadJobState,
  DownloadRequest,
  MediaFormat,
  MediaInfo,
  MediaPlatform,
  MediaQuality,
} from "@/types/media";

type PassiveStatus =
  | "idle"
  | "analyzing"
  | "ready"
  | "completed"
  | "cancelled"
  | "error";

type ActiveStatus = "queued" | "downloading" | "processing";

type RequestState =
  | { status: PassiveStatus; message: string }
  | {
      status: ActiveStatus;
      message: string;
      jobId: string;
      job: DownloadJobState;
      isCancelling: boolean;
    };

const INITIAL_STATE: RequestState = { status: "idle", message: "" };

function isActiveState(
  state: RequestState,
): state is Extract<RequestState, { status: ActiveStatus }> {
  return ["queued", "downloading", "processing"].includes(state.status);
}

function isValidWebUrl(value: string): boolean {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

const NOTICE_TONES: Partial<Record<PassiveStatus, NoticeTone>> = {
  completed: "success",
  cancelled: "warning",
  error: "danger",
};

export function DownloaderPanel() {
  const [url, setUrl] = useState("");
  const [requestState, setRequestState] = useState<RequestState>(INITIAL_STATE);
  const [preview, setPreview] = useState<MediaInfo | null>(null);
  const [previewPlatform, setPreviewPlatform] = useState<MediaPlatform | null>(null);
  const [format, setFormat] = useState<MediaFormat>("mp4");
  const [quality, setQuality] = useState<MediaQuality>("best");
  const [audioQuality, setAudioQuality] = useState<AudioQuality>(192);
  const eventSourceRef = useRef<EventSource | null>(null);
  const streamRef = useRef<AbortController | null>(null);

  function closeEventSource() {
    eventSourceRef.current?.close();
    eventSourceRef.current = null;
  }

  useEffect(() => () => {
    closeEventSource();
    streamRef.current?.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedUrl = url.trim();

    if (!normalizedUrl) {
      setRequestState({ status: "error", message: "Cola um link primeiro." });
      return;
    }

    if (!isValidWebUrl(normalizedUrl)) {
      setRequestState({
        status: "error",
        message: "Esse link não parece completo. Usa o endereço inteiro, com https://.",
      });
      return;
    }

    setPreview(null);
    setPreviewPlatform(null);
    setQuality("best");
    setRequestState({ status: "analyzing", message: "" });

    try {
      const result = await analyzeMedia(normalizedUrl);
      setPreview(result.media);
      setPreviewPlatform(result.platform);
      if (format === "mp3" && !result.media.formats.some((item) => item.type === "audio")) {
        setFormat("mp4");
      }
      setRequestState({ status: "ready", message: "" });
    } catch (error) {
      setRequestState({
        status: "error",
        message:
          error instanceof ApiRequestError
            ? error.message
            : "Alguma coisa saiu errado. Tenta de novo.",
      });
    }
  }

  function retrieveReadyFile(job: DownloadJobState) {
    closeEventSource();
    try {
      const result = startJobFileDownload(job, format, preview?.title ?? "");
      setRequestState({
        status: "completed",
        message: `${result.filename} está a caminho. Acompanha pelos downloads do navegador.`,
      });
    } catch {
      setRequestState({
        status: "error",
        message: "O arquivo ficou pronto, mas o navegador não começou o download. Tenta de novo.",
      });
    }
  }

  function handleJobUpdate(job: DownloadJobState) {
    if (job.status === "ready") {
      retrieveReadyFile(job);
      return;
    }
    if (job.status === "failed") {
      closeEventSource();
      setRequestState({
        status: "error",
        message: job.error ?? "O download não terminou. Tenta de novo.",
      });
      return;
    }
    if (job.status === "cancelled") {
      closeEventSource();
      setRequestState({ status: "cancelled", message: "Download cancelado." });
      return;
    }

    setRequestState({
      status: job.status,
      message: "",
      jobId: job.job_id,
      job,
      isCancelling: false,
    });
  }

  async function handleDownload() {
    if (!preview || isActiveState(requestState)) {
      return;
    }

    let request: DownloadRequest;
    if (format === "mp4") {
      const selectedQuality =
        quality === "best"
          ? preview.qualities[0]
          : Number.parseInt(quality.replace(/p$/, ""), 10);

      if (!selectedQuality || !preview.qualities.includes(selectedQuality)) {
        setRequestState({
          status: "error",
          message: "Escolhe uma qualidade disponível antes de baixar.",
        });
        return;
      }
      request = { url: preview.original_url, format: "mp4", quality: selectedQuality };
    } else {
      request = { url: preview.original_url, format: "mp3", audio_quality: audioQuality };
    }

    try {
      const streaming = process.env.NEXT_PUBLIC_STREAM_DOWNLOAD === "1";
      const created = streaming ? { job_id: "stream" } : await createDownloadJob(request);
      const queuedJob: DownloadJobState = {
        job_id: created.job_id,
        platform: previewPlatform ?? "youtube",
        status: "queued",
        stage: "Preparing",
        progress: null,
        downloaded_bytes: null,
        total_bytes: null,
        speed: null,
        eta: null,
        filename: null,
        mime_type: null,
        error: null,
        created_at: new Date().toISOString(),
        completed_at: null,
      };
      setRequestState({
        status: "queued",
        message: "",
        jobId: created.job_id,
        job: queuedJob,
        isCancelling: false,
      });

      if (streaming) {
        const controller = new AbortController();
        streamRef.current = controller;
        const timer = setTimeout(() => controller.abort("timeout"), 295_000);
        try {
          const { filename } = await streamDownload(request, controller.signal, handleJobUpdate);
          setRequestState({
            status: "completed",
            message: `${filename} está a caminho. Acompanha pelos downloads do navegador.`,
          });
        } catch (error) {
          if (controller.signal.reason === "timeout") {
            setRequestState({
              status: "error",
              message: "O download atingiu o limite de 5 minutos. Tenta uma qualidade menor.",
            });
          } else if (controller.signal.aborted) {
            setRequestState({ status: "cancelled", message: "Download cancelado." });
          } else {
            throw error;
          }
        } finally {
          clearTimeout(timer);
          streamRef.current = null;
        }
        return;
      }

      eventSourceRef.current = subscribeToDownloadJob(created.job_id, {
        onUpdate: handleJobUpdate,
        onConnectionError: () => {
          closeEventSource();
          void cancelDownloadJob(created.job_id).catch(() => undefined);
          setRequestState((current) =>
            isActiveState(current) && current.jobId === created.job_id
              ? {
                  status: "error",
                  message: "A conexão caiu no meio do caminho. Tenta de novo.",
                }
              : current,
          );
        },
      });
    } catch (error) {
      setRequestState({
        status: "error",
        message:
          error instanceof ApiRequestError
            ? error.message
            : "O download não começou. Tenta de novo.",
      });
    }
  }

  async function handleCancel() {
    if (!isActiveState(requestState)) {
      return;
    }

    const jobId = requestState.jobId;
    setRequestState({ ...requestState, isCancelling: true });
    if (streamRef.current) {
      streamRef.current.abort();
      return;
    }
    try {
      await cancelDownloadJob(jobId);
      closeEventSource();
      setRequestState({ status: "cancelled", message: "Download cancelado." });
    } catch (error) {
      setRequestState({
        status: "error",
        message:
          error instanceof ApiRequestError
            ? error.message
            : "Não deu para cancelar. Tenta de novo.",
      });
    }
  }

  const isAnalyzing = requestState.status === "analyzing";
  const activeState = isActiveState(requestState) ? requestState : null;
  const isBusy = isAnalyzing || activeState !== null;
  const noticeTone = NOTICE_TONES[requestState.status as PassiveStatus];
  const showNotice = noticeTone !== undefined && requestState.message !== "";

  return (
    <div className="grid gap-12">
      <section aria-labelledby="hero-title" className="grid gap-8 pt-6 sm:pt-14">
        <div className="grid gap-5">
          <h1 id="hero-title" className="display-xl">
            Cola o link.
            <br />
            <span className="text-knob">Puxa o arquivo.</span>
          </h1>
          <p className="max-w-[46ch] text-[17px] leading-7 text-ink-muted">
            Vídeos públicos do YouTube, TikTok, Instagram e X, em MP4 ou MP3.
            Sem conta e sem extensão.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid max-w-3xl gap-3">
          <div className="pd-field">
            <input
              id="media-url"
              name="url"
              type="url"
              inputMode="url"
              autoComplete="off"
              value={url}
              disabled={isBusy}
              onChange={(event) => {
                setUrl(event.target.value);
                if (preview !== null && !activeState) {
                  setPreview(null);
                  setPreviewPlatform(null);
                  setQuality("best");
                  setAudioQuality(192);
                }
                if (!activeState) {
                  setRequestState(INITIAL_STATE);
                }
              }}
              placeholder="https://youtube.com/watch?v=..."
              aria-label="Link do vídeo"
              aria-describedby={showNotice ? "status-notice" : "platforms-hint"}
              aria-invalid={requestState.status === "error" && preview === null}
            />
            <button
              type="submit"
              disabled={isBusy}
              className={`pd-btn ${preview ? "pd-btn-quiet" : "pd-btn-primary"}`}
            >
              {isAnalyzing ? (
                "Lendo o link..."
              ) : (
                <>
                  <PullIcon />
                  {preview ? "Puxar outro" : "Puxar"}
                </>
              )}
            </button>
          </div>
          <p id="platforms-hint" className="pd-overline text-ink-muted">
            YouTube / TikTok / Instagram / X
          </p>
        </form>

        {showNotice && (
          <div className="max-w-3xl">
            <Notice id="status-notice" tone={noticeTone}>
              {requestState.message}
            </Notice>
          </div>
        )}
      </section>

      {isAnalyzing && (
        <div className="pd-card" aria-hidden="true">
          <div className="pd-thumb pd-skeleton" />
          <div className="grid content-start gap-3">
            <div className="pd-skeleton h-5 w-24" />
            <div className="pd-skeleton h-7 w-4/5" />
            <div className="pd-skeleton h-4 w-1/3" />
          </div>
        </div>
      )}

      {preview && previewPlatform && (
        <MediaPreview
          data={preview}
          platform={previewPlatform}
          format={format}
          quality={quality}
          audioQuality={audioQuality}
          isDownloading={activeState !== null}
          onDownload={handleDownload}
          onFormatChange={(nextFormat) => {
            setFormat(nextFormat);
            if (nextFormat === "mp4") {
              setQuality("best");
            } else {
              setAudioQuality(192);
            }
            if (!activeState) {
              setRequestState({ status: "ready", message: "" });
            }
          }}
          onAudioQualityChange={setAudioQuality}
          onQualityChange={setQuality}
        >
          {activeState && (
            <DownloadProgress
              job={activeState.job}
              isCancelling={activeState.isCancelling}
              canCancel
              onCancel={handleCancel}
            />
          )}
        </MediaPreview>
      )}
    </div>
  );
}
