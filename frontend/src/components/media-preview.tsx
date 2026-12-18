import Image from "next/image";
import type { ReactNode } from "react";

import { ChevronDownIcon, PullIcon } from "@/components/icons";
import { formatDuration } from "@/lib/format-duration";
import {
  SUPPORTED_MP3_BITRATES,
  type AudioQuality,
  type MediaFormat,
  type MediaInfo,
  type MediaPlatform,
  type MediaQuality,
} from "@/types/media";

interface MediaPreviewProps {
  data: MediaInfo;
  platform: MediaPlatform;
  format: MediaFormat;
  quality: MediaQuality;
  audioQuality: AudioQuality;
  isDownloading: boolean;
  onDownload: () => void;
  onAudioQualityChange: (quality: AudioQuality) => void;
  onFormatChange: (format: MediaFormat) => void;
  onQualityChange: (quality: MediaQuality) => void;
  /** The timeline and cancel button while a job runs. */
  children?: ReactNode;
}

export const platformLabels: Record<MediaPlatform, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  twitter: "X",
};

export function MediaPreview({
  data,
  platform,
  format,
  quality,
  audioQuality,
  isDownloading,
  onDownload,
  onAudioQualityChange,
  onFormatChange,
  onQualityChange,
  children,
}: MediaPreviewProps) {
  const hasAudio = data.formats.some((item) => item.type === "audio");
  const canDownload =
    !isDownloading && (format === "mp3" ? hasAudio : data.qualities.length > 0);
  const formatOptions: Array<{ value: MediaFormat; label: string; hint: string; disabled: boolean }> = [
    { value: "mp4", label: "MP4", hint: "Vídeo", disabled: false },
    { value: "mp3", label: "MP3", hint: hasAudio ? "Áudio" : "Sem áudio", disabled: !hasAudio },
  ];

  return (
    <article className="pd-card" aria-label={`Mídia: ${data.title}`} aria-busy={isDownloading}>
      <div className="pd-thumb">
        {data.thumbnail && (
          <Image
            src={data.thumbnail}
            alt={`Miniatura de ${data.title}`}
            fill
            sizes="(max-width: 720px) 100vw, 320px"
            className="object-cover"
          />
        )}
        {data.duration !== null && (
          <span className="pd-duration">{formatDuration(data.duration)}</span>
        )}
      </div>

      <div className="pd-card-body">
        <span className="pd-tag pd-overline">{platformLabels[platform]}</span>
        <h2 className="heading pd-card-title">{data.title}</h2>
        {data.author && <p className="text-[14px] text-ink-muted">{data.author}</p>}

        <div className="pd-card-actions">
          <div className="pd-seg" role="radiogroup" aria-label="Formato">
            {formatOptions.map((option) => (
              <label key={option.value}>
                <input
                  type="radio"
                  name="format"
                  value={option.value}
                  checked={format === option.value}
                  disabled={isDownloading || option.disabled}
                  onChange={() => onFormatChange(option.value)}
                />
                <span>
                  <b>{option.label}</b>
                  <small>{option.hint}</small>
                </span>
              </label>
            ))}
          </div>

          <label className="grid gap-1.5">
            <span className="pd-overline text-ink-muted">
              {format === "mp4" ? "Qualidade" : "Bitrate"}
            </span>
            <span className="pd-select min-w-[11rem]">
              {format === "mp4" ? (
                <select
                  value={quality}
                  disabled={isDownloading}
                  onChange={(event) => onQualityChange(event.target.value as MediaQuality)}
                >
                  <option value="best">Melhor ({data.qualities[0] ?? "—"}p)</option>
                  {data.qualities.map((available) => (
                    <option key={available} value={`${available}p`}>
                      {available}p
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={audioQuality}
                  disabled={isDownloading}
                  onChange={(event) =>
                    onAudioQualityChange(Number(event.target.value) as AudioQuality)
                  }
                >
                  {SUPPORTED_MP3_BITRATES.map((bitrate) => (
                    <option key={bitrate} value={bitrate}>
                      {bitrate} kbps
                    </option>
                  ))}
                </select>
              )}
              <ChevronDownIcon />
            </span>
          </label>

          <button
            type="button"
            disabled={!canDownload}
            onClick={onDownload}
            className="pd-btn pd-btn-primary min-h-12"
          >
            <PullIcon />
            {isDownloading ? "Baixando..." : format === "mp3" ? "Baixar MP3" : "Baixar MP4"}
          </button>
        </div>

        {format === "mp3" && !isDownloading && (
          <p className="text-[13px] text-ink-muted">
            O bitrate define a conversão. Ele não melhora o áudio original.
          </p>
        )}

        {children && <div className="mt-4">{children}</div>}
      </div>
    </article>
  );
}
