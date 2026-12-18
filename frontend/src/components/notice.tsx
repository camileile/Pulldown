import type { ReactNode } from "react";

import { AlertIcon, CheckIcon, InfoIcon, XIcon } from "@/components/icons";

export type NoticeTone = "info" | "success" | "warning" | "danger";

const ICONS = { info: InfoIcon, success: CheckIcon, warning: AlertIcon, danger: XIcon };

// Each state leads with a word so it never depends on colour alone.
const WORDS: Record<NoticeTone, string> = {
  info: "",
  success: "Pronto.",
  warning: "Atenção.",
  danger: "Não deu.",
};

interface NoticeProps {
  tone?: NoticeTone;
  title?: string;
  children: ReactNode;
  id?: string;
}

export function Notice({ tone = "info", title, children, id }: NoticeProps) {
  const Icon = ICONS[tone];
  const word = title ?? WORDS[tone];
  return (
    <div id={id} className={`pd-notice pd-notice-${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon />
      <p>
        {word && <strong>{word}</strong>}
        {children}
      </p>
    </div>
  );
}
