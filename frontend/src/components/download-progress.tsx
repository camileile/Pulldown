import { formatBytes, formatEta, formatSpeed } from "@/lib/format-transfer";
import type { DownloadJobState } from "@/types/media";

interface DownloadProgressProps {
  job: DownloadJobState;
  isCancelling: boolean;
  canCancel: boolean;
  onCancel: () => void;
}

const TICKS = 48;

const stageLabels: Record<string, string> = {
  Preparing: "Preparando",
  "Downloading media": "Baixando",
  "Downloading video": "Baixando vídeo",
  "Downloading audio": "Baixando áudio",
  "Finalizing download": "Finalizando",
  "Merging video and audio": "Juntando vídeo e áudio",
  "Converting to MP3": "Convertendo para MP3",
};

/**
 * The Pulldown timeline: tick marks like a video editor's ruler, done ticks in
 * `pull`, a pink needle at the current position. With no percentage from the
 * server (merge, MP3 conversion) the ticks pulse and the needle hides.
 */
export function DownloadProgress({
  job,
  isCancelling,
  canCancel,
  onCancel,
}: DownloadProgressProps) {
  const progress =
    job.progress === null ? null : Math.max(0, Math.min(100, job.progress));
  const stage = stageLabels[job.stage] ?? job.stage;
  const done = progress === null ? 0 : Math.round((progress / 100) * TICKS);
  const downloaded = formatBytes(job.downloaded_bytes);
  const total = formatBytes(job.total_bytes);
  const speed = formatSpeed(job.speed);
  const eta = formatEta(job.eta);

  return (
    <section className="grid gap-4" aria-label="Progresso do download">
      <div className={`pd-timeline ${progress === null ? "pd-timeline-busy" : ""}`}>
        <div
          className="pd-track"
          role="progressbar"
          aria-label={progress === null ? `${stage}, progresso indeterminado` : stage}
          aria-valuemin={progress === null ? undefined : 0}
          aria-valuemax={progress === null ? undefined : 100}
          aria-valuenow={progress === null ? undefined : Math.round(progress)}
        >
          <div className="pd-ticks">
            {Array.from({ length: TICKS }, (_, index) => (
              <i
                key={index}
                className={index < done ? "on" : undefined}
                style={
                  progress === null
                    ? { animationDelay: `${(index % 12) * 0.1}s` }
                    : undefined
                }
              />
            ))}
          </div>
          {progress !== null && (
            <span className="pd-needle" style={{ left: `${progress}%` }} />
          )}
        </div>
        <div className="pd-meta" aria-live="polite">
          <strong>{progress === null ? stage : `${Math.round(progress)}%`}</strong>
          {progress !== null && <span>{stage}</span>}
          {downloaded && <span>{total ? `${downloaded} de ${total}` : downloaded}</span>}
          {speed && <span>{speed}</span>}
          {eta && <span>faltam {eta}</span>}
        </div>
      </div>

      {canCancel && (
        <div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isCancelling}
            className="pd-btn pd-btn-secondary"
          >
            {isCancelling ? "Cancelando..." : "Cancelar"}
          </button>
        </div>
      )}
    </section>
  );
}
