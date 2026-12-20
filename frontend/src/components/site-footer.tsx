import Link from "next/link";

import { Mark } from "@/components/brand";
import { siteConfig } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="pd-footer mt-auto">
      <div className="pd-container flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Mark className="size-7 shrink-0 text-ink" />
          <p className="max-w-[44ch] text-[13px] leading-5 text-ink-muted">
            Use só com conteúdo que você tem direito de baixar. O Pulldown não
            contorna conteúdo privado nem proteção contra cópia.
          </p>
        </div>
        <nav
          className="pd-overline flex flex-wrap gap-x-5 gap-y-2"
          aria-label="Links institucionais"
        >
          <Link href="/extensao">Extensão</Link>
          {siteConfig.support.enabled && <Link href="/#apoiar">Apoiar</Link>}
          <Link href="/privacy">Privacidade</Link>
          <Link href="/terms">Termos</Link>
          <a href={siteConfig.contactUrl} target="_blank" rel="noopener noreferrer">
            Contato
          </a>
          <a href={siteConfig.repositoryUrl} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
