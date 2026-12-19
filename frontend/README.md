# Pulldown Frontend

Interface web do Pulldown construída com Next.js, TypeScript, App Router e
Tailwind CSS. A identidade visual (tokens, tipografia e logo) está descrita no
[README principal](../README.md#identidade-visual).

## Configuração

```bash
npm install
cp .env.example .env.local
```

No arquivo `.env.local`, configure a URL da API:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_URL=https://github.com/camileile/Pulldown/issues
```

Para mostrar a seção "Apoiar", defina também `NEXT_PUBLIC_PIX_KEY` (e, se
quiser, `NEXT_PUBLIC_PIX_NAME`, `NEXT_PUBLIC_PIX_CITY` e
`NEXT_PUBLIC_DONATE_URL`). Sem elas, a seção e os links "Apoiar" não aparecem.
Como são lidas no build, mudar esses valores exige um novo deploy.

## Scripts

```bash
npm run dev        # servidor de desenvolvimento
npm run lint       # análise estática
npm run typecheck  # validação TypeScript
npm run build      # build de produção
npm run start      # execução do build
```

O fluxo de análise depende da API FastAPI disponível em
`NEXT_PUBLIC_API_URL`. A interface mostra mensagens amigáveis quando o backend
está indisponível e renderiza os metadados reais normalizados pela API. Após a
análise, o usuário pode escolher uma resolução MP4 ou um bitrate MP3. A interface
cria um job, acompanha progresso real por SSE, mostra velocidade e ETA quando
disponíveis, identifica a fase de FFmpeg e permite cancelar. Ao receber o evento
`ready`, entrega o arquivo direto ao gerenciador de downloads do navegador, com o
nome sugerido pelo backend, sem carregá-lo na memória da página. O SSE se
reconecta sozinho depois de quedas rápidas de rede.

Jobs não são recuperados depois de recarregar a página nesta etapa. A interface
informa que o bitrate MP3 é uma configuração de conversão, não um aumento da
qualidade original.

## Produção

Configure `NEXT_PUBLIC_API_URL` e `NEXT_PUBLIC_SITE_URL` com URLs HTTPS antes do
build. A URL do site alimenta canonical, Open Graph, robots e sitemap. O app
inclui CSP, proteção contra framing, `nosniff`, Referrer Policy e Permissions
Policy; HSTS é incluído somente quando a URL pública configurada usa HTTPS.

Não há analytics ou cookies não essenciais por padrão. Privacidade, termos,
contato e 404 são rotas estáticas do App Router.
