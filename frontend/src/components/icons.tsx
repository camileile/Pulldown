import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

// Outline icons: 1.75 stroke, square ends (see the Pulldown brand book).
const iconDefaults = {
  fill: "none",
  viewBox: "0 0 24 24",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
};

/** Reserved for the pull/download action. */
export function PullIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
    </svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M12 11v5M12 7.5v.5M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M12 8v5M12 16v.5M12 3L2.5 20h19z" />
    </svg>
  );
}

export function XIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M9 9h11v11H9zM5 15H4V4h11v1" />
    </svg>
  );
}

export function ExternalIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <path d="M20.5 14.4A8 8 0 0 1 9.6 3.5 8.5 8.5 0 1 0 20.5 14.4Z" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...iconDefaults} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
