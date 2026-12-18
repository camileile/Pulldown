import { ImageResponse } from "next/og";

export const alt = "Pulldown: cola o link, puxa o arquivo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Brand colours (see the Pulldown design system).
const GROUND = "#020413";
const INK = "#F4F5FB";
const MUTED = "#9AA0C3";
const PULL = "#0045DE";
const KNOB = "#FD7299";
const LINE = "#252C63";

function Shade({ x, width, height, color, cord, knobColor = KNOB }: {
  x: number; width: number; height: number; color: string; cord: number; knobColor?: string;
}) {
  return (
    <div style={{ position: "absolute", left: x, top: 0, display: "flex", flexDirection: "column", alignItems: "center", width }}>
      <div style={{ width, height, background: color, borderRadius: "0 0 6px 6px" }} />
      <div style={{ width: 6, height: cord, background: MUTED }} />
      <div style={{ width: 26, height: 26, borderRadius: 13, background: knobColor }} />
    </div>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ position: "relative", display: "flex", width: "100%", height: "100%", background: GROUND }}>
      <Shade x={680} width={230} height={330} color={PULL} cord={70} />
      <Shade x={940} width={130} height={170} color={KNOB} cord={50} knobColor={PULL} />
      <Shade x={1100} width={140} height={250} color={LINE} cord={80} />

      <div style={{ position: "absolute", left: 80, bottom: 90, display: "flex", flexDirection: "column" }}>
        <svg width="456" height="128" viewBox="-2 0 228 64">
          <g fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="bevel">
            <path d="M3 20V51" />
            <circle cx="15" cy="32" r="12" />
            <path d="M37 20V32a12 12 0 0 0 24 0V20M61 20V44" />
            <path d="M71 4V44M81 4V44" />
            <circle cx="103" cy="32" r="12" />
            <path d="M115 4V44" />
            <circle cx="137" cy="32" r="12" />
            <path d="M157 20L164 44L171 24L178 44L185 20" />
            <path d="M195 20V44M195 32a12 12 0 0 1 24 0V44" />
          </g>
          <circle cx="3" cy="57" r="5" fill={KNOB} />
        </svg>
        <div style={{ display: "flex", marginTop: 36, fontSize: 40, fontWeight: 700, color: INK }}>
          Cola o link.&nbsp;<span style={{ color: KNOB }}>Puxa o arquivo.</span>
        </div>
        <div style={{ display: "flex", marginTop: 16, fontSize: 24, letterSpacing: 3, color: MUTED }}>
          YOUTUBE / TIKTOK / INSTAGRAM / X
        </div>
      </div>
    </div>,
    size,
  );
}
