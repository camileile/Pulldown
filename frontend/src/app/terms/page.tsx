import type { Metadata } from "next";

import { LegalWindow } from "@/components/legal-window";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "Condições simples para usar o Pulldown com responsabilidade.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalWindow title="Termos de uso" subtitle="Usa com responsabilidade">
      <p>
        Use o Pulldown só com conteúdo que você tem direito ou permissão de
        baixar. Respeitar direitos autorais, os termos das plataformas e as leis
        aplicáveis é responsabilidade sua.
      </p>
      <h2>O que o Pulldown não faz</h2>
      <p>
        O Pulldown não contorna DRM, paywalls, contas privadas nem conteúdo que
        exija login. Ele depende das plataformas e do extrator, e pode parar de
        funcionar quando esses serviços mudam.
      </p>
      <h2>Sem garantia de disponibilidade</h2>
      <p>
        O serviço é uma ferramenta, com limites de duração, tamanho, downloads
        simultâneos e frequência. Os downloads são temporários e podem se perder
        em reinícios ou manutenções.
      </p>
      <p>
        Este texto descreve as condições do projeto de forma simples e não
        substitui orientação jurídica.
      </p>
    </LegalWindow>
  );
}
