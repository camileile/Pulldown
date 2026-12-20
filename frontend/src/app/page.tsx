import Link from "next/link";

import { ContextMenuMock } from "@/components/context-menu-mock";
import { DownloaderPanel } from "@/components/downloader-panel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SupportSection } from "@/components/support-section";

const steps = [
  {
    title: "Cola o link",
    text: "Copia o endereço de um vídeo público e cola no campo. O Pulldown lê título, duração e qualidades disponíveis.",
  },
  {
    title: "Escolhe o formato",
    text: "MP4 na resolução que a plataforma oferece, ou MP3 de 128 a 320 kbps quando o vídeo tem áudio.",
  },
  {
    title: "Puxa o arquivo",
    text: "O progresso vem direto do servidor. Quando termina, o arquivo vai para os downloads do seu navegador.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="pd-container flex-1 pb-20">
        <DownloaderPanel />

        <section id="como-funciona" aria-labelledby="how-title" className="mt-24 grid gap-8 scroll-mt-8">
          <div className="grid gap-3">
            <p className="pd-overline text-ink-muted">Como funciona</p>
            <h2 id="how-title" className="display-lg max-w-[16ch]">
              Três passos, nenhum cadastro.
            </h2>
          </div>
          <ol className="pd-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span className="pd-step-n data">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="heading">{step.title}</h3>
                <p className="mt-2 text-ink-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="ext-teaser-title" className="pd-ext-teaser mt-24">
          <div className="grid content-start gap-4">
            <p className="pd-overline flex items-center gap-2 text-ink-muted">
              <span className="pd-badge-new">Novo</span>
              Extensão para o navegador
            </p>
            <h2 id="ext-teaser-title" className="display-lg max-w-[14ch]">
              Agora no clique direito.
            </h2>
            <p className="max-w-[44ch] text-ink-muted">
              Baixa sem sair da página do vídeo: clique direito, escolhe o formato,
              pronto. Para Chrome, Edge, Brave e Opera.
            </p>
            <p>
              <Link href="/extensao" className="pd-btn pd-btn-secondary">
                Ver como instalar
              </Link>
            </p>
          </div>
          <ContextMenuMock compact />
        </section>

        <SupportSection />
      </main>
      <SiteFooter />
    </div>
  );
}
