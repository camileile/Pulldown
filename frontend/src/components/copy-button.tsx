"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon, CopyIcon } from "@/components/icons";

interface CopyButtonProps {
  value: string;
  label: string;
  /** Accessible description of what gets copied. */
  description: string;
  className?: string;
}

export function CopyButton({ value, label, description, className }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    },
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setState("idle"), 2400);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`pd-btn pd-btn-secondary ${className ?? ""}`}
      aria-label={`${label}: ${description}`}
    >
      {state === "copied" ? <CheckIcon className="text-success" /> : <CopyIcon />}
      <span aria-live="polite">
        {state === "copied" ? "Copiado" : state === "failed" ? "Não deu. Copia à mão." : label}
      </span>
    </button>
  );
}
