import type { Metadata } from "next";

import { ContextMenuMock } from "@/components/context-menu-mock";
import { CopyButton } from "@/components/copy-button";
import { ExternalIcon, PullIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getExtensionDownload } from "@/lib/extension-download";

export const metadata: Metadata = {
  title: "Extensão para o navegador",
  description:
    "Baixe vídeos com o clique direito: a extensão do Pulldown para Chrome, Edge, Brave e Opera.",
  alternates: { canonical: "/extensao" },
};

const features = [
  {
    title: "Clique direito no vídeo",
    text: "Numa página do YouTube, TikTok, Instagram ou X, escolhe \"Baixar este vídeo com Pulldown\". Também funciona em links para esses vídeos em qualquer site.",
  },
  {
    title: "O site no ícone",
    text: "Clica no ícone da extensão e cola o link, como aqui. Se a aba aberta já é um vídeo, o link vem preenchido.",
  },
  {
    title: "Baixa em segundo plano",
    text: "Pode fechar a janelinha: a porcentagem aparece no ícone e o arquivo vai direto para os downloads do navegador.",
  },
];

function formatSize(bytes: number | null): string | null {
  if (bytes === null) return null;
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function ExtensionPage() {
  const download = getExtensionDownload();
  const size = formatSize(download.bytes);
  const details = [download.version && `v${download.version}`, size, ".zip"].filter(Boolean).join(" · ");

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="pd-container flex-1 pb-20">
        <section aria-labelledby="ext-title" className="pd-ext-hero pt-6 sm:pt-14">
          <div className="grid content-start gap-6">
            <p className="pd-overline flex items-center gap-2 text-ink-muted">
              <span className="pd-badge-new">Novo</span>
              Extensão para o navegador
            </p>
            <h1 id="ext-title" className="display-xl">
              Clique direito.
              <br />
              <span className="text-knob">Puxa o vídeo.</span>
            </h1>
            <p className="max-w-[46ch] text-[17px] leading-7 text-ink-muted">
              O Pulldown agora mora no navegador. Baixa sem sair da página do vídeo,
              no Chrome, Edge, Brave ou Opera.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {download.zipUrl ? (
                <a href={download.zipUrl} download className="pd-btn pd-btn-primary min-h-12">
                  <PullIcon />
                  Baixar a extensão
                </a>
              ) : (
                <a
                  href={download.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pd-btn pd-btn-primary min-h-12"
                >
                  Baixar no GitHub
                  <ExternalIcon />
                </a>
              )}
              {download.zipUrl && details && <span className="data text-ink-muted">{details}</span>}
            </div>
          </div>
          <ContextMenuMock />
        </section>

        <section aria-labelledby="install-title" className="mt-24 grid gap-8">
          <div className="grid gap-3">
            <p className="pd-overline text-ink-muted">Instalar</p>
            <h2 id="install-title" className="display-lg max-w-[18ch]">
              Um minuto, quatro passos.
            </h2>
            <p className="max-w-[60ch] text-ink-muted">
              A extensão ainda não está na Chrome Web Store. Enquanto isso, ela entra
              pelo modo do desenvolvedor do navegador, que é o jeito oficial de instalar
              uma extensão baixada.
            </p>
          </div>

          <ol className="pd-steps pd-steps-4">
            <li>
              <span className="pd-step-n data">01</span>
              <h3 className="heading">Baixa e descompacta</h3>
              <p className="mt-2 text-ink-muted">
                Baixa o <span className="data text-ink">.zip</span> e extrai. Vai aparecer
                a pasta <span className="data text-ink">pulldown-extension</span>. Guarda
                ela num lugar fixo: o navegador usa essa pasta.
              </p>
            </li>
            <li>
              <span className="pd-step-n data">02</span>
              <h3 className="heading">Abre as extensões</h3>
              <p className="mt-2 text-ink-muted">
                Cola este endereço numa aba nova. No Edge, troca{" "}
                <span className="data text-ink">chrome</span> por{" "}
                <span className="data text-ink">edge</span>.
              </p>
              <div className="mt-4">
                <CopyButton
                  value="chrome://extensions"
                  label="chrome://extensions"
                  description="endereço da página de extensões"
                  className="pd-btn-mono"
                />
              </div>
            </li>
            <li>
              <span className="pd-step-n data">03</span>
              <h3 className="heading">Liga o modo desenvolvedor</h3>
              <p className="mt-2 text-ink-muted">
                No canto superior direito da página, liga a chave{" "}
                <strong className="text-ink">Modo do desenvolvedor</strong>.
              </p>
            </li>
            <li>
              <span className="pd-step-n data">04</span>
              <h3 className="heading">Carrega a pasta</h3>
              <p className="mt-2 text-ink-muted">
                Clica em <strong className="text-ink">Carregar sem compactação</strong> e
                escolhe a pasta <span className="data text-ink">pulldown-extension</span>.
                Depois fixa o ícone na barra, pelo quebra-cabeça.
              </p>
            </li>
          </ol>
        </section>

        <section aria-labelledby="what-title" className="mt-24 grid gap-8">
          <div className="grid gap-3">
            <p className="pd-overline text-ink-muted">O que ela faz</p>
            <h2 id="what-title" className="display-lg max-w-[18ch]">
              O mesmo Pulldown, mais perto.
            </h2>
          </div>
          <ul className="pd-steps">
            {features.map((feature) => (
              <li key={feature.title}>
                <h3 className="heading">{feature.title}</h3>
                <p className="mt-2 text-ink-muted">{feature.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-title" className="mt-24 grid max-w-3xl gap-6">
          <h2 id="faq-title" className="display-lg">Bom saber</h2>
          <dl className="pd-faq">
            <div>
              <dt className="heading">Não apareceu no clique direito do YouTube</dt>
              <dd>
                Em cima do player, o primeiro clique direito abre o menu do próprio
                YouTube. Clica com o direito de novo, ou fora do vídeo, para ver o menu do
                navegador.
              </dd>
            </div>
            <div>
              <dt className="heading">O navegador avisou sobre extensões no modo desenvolvedor</dt>
              <dd>
                É normal para qualquer extensão instalada fora da loja. O código da
                extensão é aberto e está{" "}
                <a href={download.sourceUrl} target="_blank" rel="noopener noreferrer">
                  no GitHub
                </a>
                . Ela não lê o conteúdo das páginas nem usa cookies: só fala com o
                servidor do Pulldown.
              </dd>
            </div>
            <div>
              <dt className="heading">Como atualizo?</dt>
              <dd>
                Baixa o .zip de novo, troca os arquivos da pasta pelos novos e clica em{" "}
                <strong className="text-ink">Recarregar</strong> no cartão da extensão, em{" "}
                <span className="data text-ink">chrome://extensions</span>.
              </dd>
            </div>
            <div>
              <dt className="heading">Funciona no Firefox ou no Safari?</dt>
              <dd>
                Ainda não. Por enquanto é para navegadores baseados em Chromium: Chrome,
                Edge, Brave e Opera.
              </dd>
            </div>
          </dl>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
