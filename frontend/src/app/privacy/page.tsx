import type { Metadata } from "next";

import { LegalWindow } from "@/components/legal-window";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Como o Pulldown trata links, arquivos temporários e dados técnicos.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalWindow title="Privacidade" subtitle="O que acontece com o seu link">
      <p>
        O Pulldown recebe o link que você cola para consultar a plataforma de
        origem e preparar o arquivo. Não precisa criar conta.
      </p>
      <h2>Arquivos temporários</h2>
      <p>
        Os downloads são processados em pastas temporárias. Arquivos prontos,
        downloads cancelados e falhas expiram sozinhos, mas podem ficar alguns
        minutos no servidor até serem retirados ou limpos. Reiniciar o servidor
        apaga o estado de todos os downloads em andamento.
      </p>
      <h2>Registros técnicos</h2>
      <p>
        O servidor pode registrar identificador da requisição, rota, plataforma,
        status, duração e tipo de erro, para diagnóstico. O Pulldown não usa
        cookies de conta e não guarda a mídia, senhas ou cookies das plataformas.
      </p>
      <h2>Serviços de terceiros</h2>
      <p>
        As plataformas de origem e o provedor de hospedagem têm políticas
        próprias. O Pulldown não controla como esses serviços tratam as
        requisições.
      </p>
    </LegalWindow>
  );
}
