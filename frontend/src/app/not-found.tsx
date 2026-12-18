import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Página não encontrada",
  description: "A página que você procurou não existe no Pulldown.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="pd-container flex-1 pb-20 pt-10 sm:pt-16">
        <section className="grid gap-6" aria-labelledby="not-found-title">
          <p className="pd-overline text-ink-muted">Erro 404</p>
          <h1 id="not-found-title" className="display-xl">
            Essa página
            <br />
            <span className="text-knob">não desceu.</span>
          </h1>
          <p className="max-w-[44ch] text-[17px] leading-7 text-ink-muted">
            O endereço não existe ou mudou de lugar. Volta para o início e cola
            o link de novo.
          </p>
          <p>
            <Link href="/" className="pd-btn pd-btn-primary">
              Voltar ao Pulldown
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
