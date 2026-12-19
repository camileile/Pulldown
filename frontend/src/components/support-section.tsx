import QRCode from "qrcode";

import { CopyButton } from "@/components/copy-button";
import { ExternalIcon } from "@/components/icons";
import { buildPixPayload } from "@/lib/pix";
import { siteConfig } from "@/lib/site-config";

/**
 * "Apoiar": a Pix QR code plus "copia e cola" and an optional external
 * donation link. Renders nothing unless NEXT_PUBLIC_PIX_KEY or
 * NEXT_PUBLIC_DONATE_URL is set. The QR code is generated on the server.
 */
export async function SupportSection() {
  const { support } = siteConfig;
  if (!support.enabled) {
    return null;
  }

  const pixPayload = support.pixKey
    ? buildPixPayload({ key: support.pixKey, name: support.pixName, city: support.pixCity })
    : null;
  // Dark on white with a quiet zone: what banking apps scan most reliably.
  const qrSvg = pixPayload
    ? await QRCode.toString(pixPayload, {
        type: "svg",
        errorCorrectionLevel: "M",
        margin: 2,
        color: { dark: "#020413", light: "#ffffff" },
      })
    : null;

  return (
    <section id="apoiar" aria-labelledby="support-title" className="pd-support mt-24 scroll-mt-8">
      <div className="grid content-start gap-5">
        <p className="pd-overline text-ink-muted">Apoiar</p>
        <h2 id="support-title" className="display-lg max-w-[14ch]">
          Gostou? Paga um café.
        </h2>
        <p className="max-w-[46ch] text-[17px] leading-7 text-ink-muted">
          O Pulldown é grátis, sem anúncio e sem conta. Se ele te ajudou, um Pix de
          qualquer valor ajuda a manter o servidor no ar.
        </p>

        <div className="flex flex-wrap gap-3">
          {pixPayload && (
            <CopyButton
              value={pixPayload}
              label="Copiar Pix copia e cola"
              description="código Pix para colar no app do banco"
            />
          )}
          {support.pixKey && (
            <CopyButton value={support.pixKey} label="Copiar chave" description="chave Pix" />
          )}
          {support.donateUrl && (
            <a
              href={support.donateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pd-btn pd-btn-ghost"
            >
              {support.donateLabel}
              <ExternalIcon />
            </a>
          )}
        </div>

        {support.pixKey && (
          <p className="data break-all text-ink-muted">
            <span className="pd-overline mr-2">Chave</span>
            {support.pixKey}
          </p>
        )}
      </div>

      {qrSvg && (
        <figure className="pd-support-hang" aria-label="QR Code do Pix">
          <span className="pd-support-cord" aria-hidden="true" />
          <div className="pd-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <figcaption className="pd-overline mt-3 text-center text-ink-muted">
            Aponta a câmera do app do banco
          </figcaption>
        </figure>
      )}
    </section>
  );
}
