import type { SVGProps } from "react";

// The knob (puller) is always the brand pink, in every version of the logo.
const KNOB = "#fd7299";

/**
 * The geometric "pulldown" wordmark. The stroke follows `currentColor`
 * (ink on the current theme); the p's stem drops like a blind cord and ends
 * in the pink knob.
 */
export function Wordmark({ title = "Pulldown", ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg viewBox="-2 0 228 64" role="img" aria-label={title} {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="bevel">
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
  );
}

/** The "p" with its knob, for small spaces. Stroke follows `currentColor`. */
export function Mark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="8">
        <path d="M18 10V46" />
        <circle cx="32" cy="24" r="14" />
      </g>
      <circle cx="18" cy="55" r="6" fill={KNOB} />
    </svg>
  );
}
