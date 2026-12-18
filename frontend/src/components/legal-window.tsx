import Link from "next/link";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

interface LegalWindowProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function LegalWindow({ title, subtitle, children }: LegalWindowProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="pd-container flex-1 pb-20 pt-10 sm:pt-16">
        <article className="grid gap-10">
          <header className="grid gap-4">
            <p className="pd-overline text-ink-muted">{title}</p>
            <h1 className="display-lg max-w-[18ch]">{subtitle}</h1>
          </header>
          <div className="legal-copy">{children}</div>
          <p>
            <Link href="/" className="pd-btn pd-btn-secondary">
              Voltar ao Pulldown
            </Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
