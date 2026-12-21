<div align="center">

<img src="docs/assets/hero.svg" alt="Pulldown: cola o link, puxa o arquivo. Um campo de link com o botão Puxar e uma barra de progresso em forma de linha do tempo." width="100%">

<br>

![Next.js](https://img.shields.io/badge/Next.js-16.5-020413?style=flat-square&logo=nextdotjs&logoColor=white&labelColor=020413&color=0045DE)
![React](https://img.shields.io/badge/React-19.3-020413?style=flat-square&logo=react&logoColor=white&labelColor=020413&color=0045DE)
![FastAPI](https://img.shields.io/badge/FastAPI-0.168-020413?style=flat-square&logo=fastapi&logoColor=white&labelColor=020413&color=0045DE)
![Python](https://img.shields.io/badge/Python-3.13-020413?style=flat-square&logo=python&logoColor=white&labelColor=020413&color=0045DE)
![yt-dlp](https://img.shields.io/badge/yt--dlp-2026.12-020413?style=flat-square&logo=youtube&logoColor=white&labelColor=020413&color=FD7299)
![Testes](https://img.shields.io/badge/testes-201%20passando-020413?style=flat-square&labelColor=020413&color=FD7299)

**[Como funciona](#como-funciona)** · **[Rodar localmente](#rodar-localmente)** · **[API](#api)** · **[Identidade visual](#identidade-visual)** · **[Produção](#produção)**

</div>

<br>

O **Pulldown** pega um vídeo público pelo link e entrega o arquivo, em **MP4** ou **MP3**. Sem conta, sem extensão, sem anúncio. Você cola o endereço, escolhe o formato e acompanha o download numa linha do tempo, com progresso real vindo do servidor.

> O nome é o gesto: *pull down*, puxar para baixo, como a cordinha de uma persiana. O "p" do logo é essa cordinha, e o puxador rosa aparece no app inteiro.

<img src="docs/assets/divider.svg" alt="" width="100%">

![Pulldown na etapa de colar o link, antes de escolher o formato.](docs/interface.jpg)

## O que acontece depois de clicar em Puxar

[Abrir o Pulldown](https://pulldown-wine.vercel.app)

A linha do tempo tem três comportamentos. Cada um corresponde ao que o servidor consegue medir.

| Etapa | O que aparece | De onde vem |
| --- | --- | --- |
| Análise | Título, miniatura e opções de qualidade | [Leitura de metadados](backend/app/services/media.py) |
| Transferência | Progresso, velocidade e tempo restante | [Eventos do job](backend/app/services/jobs.py) |
| Conversão | Indicador sem porcentagem | [Processamento com FFmpeg](backend/app/services/ffmpeg.py) |

Se a conexão de eventos cair, o [cliente](frontend/src/lib/api.ts) pode voltar a acompanhar o mesmo trabalho. O arquivo final é entregue pelo navegador.

## Como funciona

<img src="docs/assets/how-it-works.svg" alt="Três passos: cola o link de um vídeo público, escolhe entre MP4 e MP3 e a qualidade, e puxa o arquivo acompanhando o progresso." width="100%">

1. **Cola o link.** O backend confere o endereço, reconhece a plataforma e lê título, autor, duração, miniatura e qualidades disponíveis, sem baixar nada ainda.
2. **Escolhe o formato.** MP4 na resolução que a plataforma oferece, ou MP3 de 128 a 320 kbps quando o vídeo tem áudio.
3. **Puxa o arquivo.** O download vira um job no servidor. O progresso chega por SSE (porcentagem, velocidade e tempo restante) e, quando termina, o arquivo vai direto para os downloads do navegador.

## O que ele faz

|  |  |
| --- | --- |
| **Quatro plataformas** | YouTube, TikTok, Instagram (Reels e posts com um vídeo) e X/Twitter. |
| **MP4 e MP3** | Junta vídeo e áudio separados com FFmpeg, sem recodificar; converte áudio para MP3 em 128, 192, 256 ou 320 kbps. |
| **Progresso de verdade** | Bytes, velocidade e ETA vêm do `yt-dlp`. Na conversão, a linha do tempo fica indeterminada: nada de porcentagem inventada. |
| **Cancelar a qualquer momento** | O job para no próximo passo do download e os temporários são apagados. |
| **Download direto** | O arquivo pronto vai para o gerenciador de downloads do navegador, sem ficar inteiro na memória da página. |
| **Aguenta quedas de rede** | O SSE se reconecta sozinho; o job só é cancelado depois de várias falhas seguidas. |
| **Seguro por padrão** | Só hosts oficiais chegam ao extrator, com limites de duração, tamanho, frequência e downloads simultâneos. |
| **Noite e Dia** | Tema escuro como padrão, tema claro salvo por navegador, layout pensado para celular. |

<details>
<summary><b>O que fica de fora, de propósito</b></summary>

<br>

O Pulldown não usa login, cookies, automação de navegador, bypass de DRM nem remoção de marca d'água. Conteúdo privado, Stories, carrosséis completos, Spaces, threads e posts com vários vídeos não são suportados. Se a mídia original tem marca d'água, ela continua no arquivo. Mídia sem áudio continua disponível em MP4, mas não oferece MP3.

</details>

### Plataformas

| Plataforma | MP4 | MP3 | Observações |
| --- | :---: | :---: | --- |
| YouTube | sim | sim | Vídeos públicos. Links curtos `youtu.be` funcionam. |
| TikTok | sim | sim | Vídeos públicos; links curtos `vm.tiktok.com` são resolvidos pelo extrator. |
| Instagram | sim | sim* | Reels e posts públicos com um único vídeo. |
| X / Twitter | sim | sim* | Posts públicos com um vídeo ou mídia animada. |

<sub>* Só quando a mídia tem faixa de áudio.</sub>

### Extensão para o navegador

Para Chrome, Edge, Brave e Opera. Clique direito num vídeo do YouTube, TikTok, Instagram ou X (ou num link para um deles) e escolha **"Baixar com Pulldown"**: a janelinha da extensão abre com o vídeo já analisado. Pelo ícone na barra, ela funciona como o site, e o download continua mesmo com a janelinha fechada, com a porcentagem no próprio ícone.

Ainda não está nas lojas. O site oferece o `.zip` e o passo a passo na página [**/extensao**](https://pulldown-wine.vercel.app/extensao): baixe, descompacte, abra `chrome://extensions`, ligue o **Modo do desenvolvedor**, clique em **Carregar sem compactação** e escolha a pasta. O zip é gerado a partir de [`extension/`](extension) a cada build do frontend (`frontend/scripts/pack-extension.mjs`). Detalhes em [`extension/README.md`](extension/README.md).

<img src="docs/assets/divider.svg" alt="" width="100%">

## Rodar localmente

**Você vai precisar de:** Node.js 22+, Python 3.11+ e FFmpeg com FFprobe no `PATH`. O `node` também precisa estar no `PATH`, porque o `yt-dlp` usa Node para resolver os desafios do YouTube.

```bash
git clone https://github.com/camileile/Pulldown.git
cd Pulldown
```

**Backend** (API em `http://localhost:8000`):

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\Activate.ps1
python -m pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

**Frontend** (app em `http://localhost:3000`), em outro terminal:

```bash
cd frontend
npm install
cp .env.example .env.local       # Windows: Copy-Item .env.example .env.local
npm run dev
```

**FFmpeg no Windows:**

```powershell
winget install --id Gyan.FFmpeg --exact
```

Feche e abra o terminal depois da instalação. A rota `GET /ready` confirma se a API está enxergando o FFmpeg, o FFprobe e a pasta temporária.

> [!TIP]
> No Claude Code, o arquivo `.claude/launch.json` sobe a API e o app com um comando cada.

### Validar

```bash
cd backend && python -m pytest                              # 201 testes, sem acessar as plataformas
cd frontend && npm run lint && npm run typecheck && npm run build
```

Os testes do backend usam mocks para extração e download. Eles cobrem a API, os quatro providers, jobs concorrentes, SSE (keepalive, reconexão, retry), cancelamento, limites, limpeza por TTL e a configuração de produção.

<details>
<summary><b>Variáveis de ambiente</b></summary>

<br>

**Frontend** (`frontend/.env.local`)

| Variável | Padrão local | Para que serve |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | URL pública da API |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | URL canônica para SEO, Open Graph, robots e sitemap |
| `NEXT_PUBLIC_CONTACT_URL` | Issues do GitHub | Link de contato no rodapé |
| `NEXT_PUBLIC_PIX_KEY` | vazio | Chave Pix da seção "Apoiar". Prefira uma chave aleatória ou e-mail, nunca CPF |
| `NEXT_PUBLIC_PIX_NAME` | `Pulldown` | Nome de quem recebe, como aparece no app do banco (até 25 letras) |
| `NEXT_PUBLIC_PIX_CITY` | `Brasil` | Cidade de quem recebe (até 15 letras) |
| `NEXT_PUBLIC_DONATE_URL` | vazio | Link externo de doação (Buy Me a Coffee, Ko-fi, LivePix…) |
| `NEXT_PUBLIC_DONATE_LABEL` | `Buy me a coffee` | Texto do botão desse link |

A seção "Apoiar" só aparece quando `NEXT_PUBLIC_PIX_KEY` ou `NEXT_PUBLIC_DONATE_URL` está definida. O QR Code e o Pix "copia e cola" (BR Code, sem valor fixo) são gerados no build, a partir dessas variáveis.

**Backend** (`backend/.env`)

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `APP_ENV` | `development` | `development`, `test` ou `production` |
| `APP_VERSION` | `0.10.0` | Versão informada pelo `/ready` |
| `FRONTEND_ORIGIN` | vazio | Origem do frontend em produção |
| `CORS_ALLOWED_ORIGINS` | localhost em dev | Lista CSV de origens exatas |
| `MAX_DURATION_SECONDS` | `1800` | Duração máxima da mídia (30 min) |
| `MAX_FILESIZE_BYTES` | `786432000` | Tamanho máximo estimado (750 MiB) |
| `MAX_CONCURRENT_JOBS` | `3` | Downloads ativos na instância |
| `MAX_JOBS_PER_CLIENT` | `2` | Downloads ativos por IP |
| `RATE_LIMIT` | `20` | Análises por minuto por IP |
| `DOWNLOAD_JOB_RATE_LIMIT` | `5` | Downloads por minuto por IP |
| `READY_JOB_TTL` | `900` | Segundos que um arquivo pronto espera ser retirado |
| `FAILED_JOB_TTL` | `300` | Segundos que um job com falha ou cancelado fica guardado |
| `LOG_LEVEL` | `INFO` | Nível dos logs em JSON |
| `TRUSTED_PROXY_IPS` | vazio | IPs que podem informar `X-Forwarded-For` |
| `CLIPFLOW_TEMP_DIR` | temporário do sistema | Pasta dos arquivos temporários |
| `MAX_URL_LENGTH` | `2048` | Tamanho máximo do link |
| `MAX_REQUEST_BODY_BYTES` | `16384` | Limite do corpo da requisição |

</details>

<img src="docs/assets/divider.svg" alt="" width="100%">

## API

| Método | Rota | O que faz |
| --- | --- | --- |
| `GET` | `/health` | Diz se o serviço está no ar |
| `GET` | `/ready` | Confere FFmpeg, FFprobe e a pasta temporária (`200` ou `503`) |
| `POST` | `/api/analyze` | Lê os metadados de um link, sem baixar |
| `POST` | `/api/download/jobs` | Cria um job de download e responde na hora com o `job_id` |
| `GET` | `/api/download/jobs/{id}/events` | Progresso por SSE: `progress`, `ready`, `error`, `cancelled` |
| `GET` | `/api/download/jobs/{id}/file` | Entrega o arquivo pronto (uma vez) e apaga o temporário |
| `DELETE` | `/api/download/jobs/{id}` | Cancela o job |

<details>
<summary><b>Exemplos de requisição e resposta</b></summary>

<br>

**Analisar um link**

```http
POST /api/analyze
Content-Type: application/json

{ "url": "https://www.youtube.com/watch?v=jNQXAC9IVRw" }
```

```json
{
  "success": true,
  "platform": "youtube",
  "media": {
    "id": "jNQXAC9IVRw",
    "title": "Me at the zoo",
    "author": "jawed",
    "duration": 19,
    "thumbnail": "https://i.ytimg.com/...",
    "original_url": "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    "qualities": [240, 144],
    "formats": [{ "format_id": "18", "type": "video", "extension": "mp4", "quality": 240, "fps": 30, "bitrate": null, "filesize": null }]
  }
}
```

A resposta bruta do `yt-dlp` nunca chega ao navegador: os formatos são reduzidos e normalizados pelo backend.

**Criar um download**

```json
{ "url": "https://www.youtube.com/watch?v=jNQXAC9IVRw", "format": "mp4", "quality": 240 }
```

```json
{ "url": "https://www.youtube.com/watch?v=jNQXAC9IVRw", "format": "mp3", "audio_quality": 192 }
```

A resposta é `202` com `{ "job_id": "…", "status": "queued" }`. O cliente nunca escolhe IDs de formato, argumentos do FFmpeg, nomes de arquivo ou caminhos: o backend monta tudo a partir da resolução ou do bitrate pedido. O SSE manda `retry: 2000` no primeiro evento e um comentário `: keepalive` a cada 10 segundos sem mudança. Pedir o arquivo antes de ele ficar pronto responde `409`.

O endpoint antigo `POST /api/download`, que devolvia o arquivo na mesma requisição, continua disponível por compatibilidade.

</details>

<img src="docs/assets/divider.svg" alt="" width="100%">

## Identidade visual

<img src="docs/assets/palette.svg" alt="Paleta do Pulldown: azul-marinho #020413 como fundo, azul #0045DE para ação e progresso, rosa #FD7299 para o puxador." width="100%">

- **Três cores, papéis fixos.** O azul-marinho `#020413` é o fundo da marca. O azul `#0045DE` aparece só na ação principal e no progresso. O rosa `#FD7299` é o puxador: o ponto do logo, a agulha da linha do tempo e no máximo um destaque por tela.
- **Tipografia.** [Archivo](https://fonts.google.com/specimen/Archivo) em largura expandida para os títulos e [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) para números e rótulos.
- **Forma.** Cantos quase retos (4px em controles, 8px em cartões), sem sombras e sem degradês. A profundidade vem da troca entre fundo, superfície e superfície elevada.
- **Voz.** Direta e informal: "Cola um link primeiro.", "Pronto. Seu arquivo está a caminho.", "Não deu. Esse vídeo é privado." Sem exclamação e sem emoji na interface.

Os tokens estão em [`frontend/src/app/globals.css`](frontend/src/app/globals.css) e o logo em [`frontend/src/components/brand.tsx`](frontend/src/components/brand.tsx).

## Arquitetura

```text
Pulldown/
├── frontend/                   Next.js 16 (App Router), React 19, Tailwind CSS 4
│   └── src/
│       ├── app/                Página, layout, páginas legais, 404, ícone e imagem OG
│       ├── components/         Painel, cartão de mídia, linha do tempo, logo, cabeçalho
│       ├── lib/                Cliente HTTP tipado e validado em tempo de execução
│       └── types/              Contratos da API
├── backend/                    FastAPI, Pydantic, Uvicorn, yt-dlp
│   ├── app/api/                Rotas HTTP (só protocolo)
│   ├── app/services/           Detector de plataforma, providers, download, jobs, rate limit
│   ├── app/schemas/            Contratos de entrada e saída
│   ├── app/observability.py    Request ID, logs em JSON, limites e proxy confiável
│   └── tests/                  Testes de API, providers, jobs e produção
├── extension/                  Extensão Manifest V3: menu de contexto, popup e download em segundo plano
└── docs/assets/                Artes animadas deste README
```

O detector central valida protocolo e host antes de qualquer chamada ao extrator; cada provider (YouTube, TikTok, Instagram, X) devolve o mesmo `MediaInfo` normalizado e todos seguem pelo mesmo pipeline de download, jobs, progresso, cancelamento, limites e limpeza. O `JobManager` protege o estado entre threads, publica versões para o SSE (esperadas com `asyncio.Event`, sem prender uma thread por conexão) e controla cancelamento e TTL.

<img src="docs/assets/divider.svg" alt="" width="100%">

## Produção

O frontend pode ir para a Vercel ou qualquer host de Next.js: configure `NEXT_PUBLIC_API_URL` com a API em HTTPS e `NEXT_PUBLIC_SITE_URL` com o domínio. O backend precisa de um host com Python, Node.js, FFmpeg/FFprobe, disco temporário gravável, SSE e tempo de requisição longo (Render, Railway, Fly.io ou um VPS). Não coloque o pipeline de `yt-dlp` e FFmpeg numa função serverless de curta duração.

```bash
uvicorn app.main:app --host 0.0.0.0 --port "$PORT" --proxy-headers --forwarded-allow-ips="IP_DO_PROXY"
```

> [!IMPORTANT]
> **Rode uma instância com um único worker.** Jobs, rate limits e eventos SSE vivem em memória; vários workers criariam estados separados e um cliente poderia criar o job num processo e consultar outro. Escalar horizontalmente exige estado compartilhado (por exemplo Redis e workers externos).

<details>
<summary><b>Segurança e proxy</b></summary>

<br>

- CORS com lista exata de origens por ambiente, nunca curinga com credenciais.
- Rate limit por IP com `Retry-After` na análise e na criação de downloads, mais limites globais e por cliente de downloads ativos.
- Só hosts reconhecidos pelo detector chegam ao extrator: a API não funciona como proxy HTTP genérico.
- Links, corpo da requisição, nomes de arquivo, tipos MIME e pastas temporárias têm limite e validação.
- O frontend envia CSP, `nosniff`, política de referrer e de permissões e proteção contra framing. HSTS e `upgrade-insecure-requests` só entram quando `NEXT_PUBLIC_SITE_URL` é HTTPS.
- Sem analytics e sem cookies não essenciais, então não há banner de consentimento.
- Termine o TLS no provedor ou no proxy. Configure `TRUSTED_PROXY_IPS` e `--forwarded-allow-ips` só com o IP do proxy real, um limite de corpo baixo (por exemplo 32 KiB), timeouts adequados para SSE e downloads, e buffering desligado na rota de eventos.

</details>

<details>
<summary><b>Checklist de lançamento</b></summary>

<br>

- [x] Interface revisada no desktop e em 375px, temas Noite e Dia
- [x] Ícone, metadados, Open Graph, canonical, robots e sitemap
- [x] Páginas de 404, privacidade e termos
- [x] Headers de segurança e HTTPS/HSTS condicionais
- [x] CORS, rate limits, concorrência, request IDs e logs estruturados
- [x] `/health`, `/ready`, TTL e limpeza de temporários
- [x] MP4/MP3 e providers cobertos pelos testes
- [ ] Repetir testes reais com TikTok, Instagram e X no ambiente final
- [ ] Rodar Lighthouse no domínio publicado
- [x] Renomear o repositório para Pulldown

</details>

## Uso responsável

Use o Pulldown só com conteúdo que você tem direito ou permissão de baixar. Respeitar direitos autorais, os termos das plataformas e as leis aplicáveis é responsabilidade de quem usa. Veja as páginas de [privacidade](frontend/src/app/privacy/page.tsx) e [termos](frontend/src/app/terms/page.tsx).

<br>

<div align="center">

<img src="frontend/src/app/icon.svg" alt="Ícone do Pulldown" width="56">

<sub><b>Pulldown</b> · cola o link, puxa o arquivo.</sub>

</div>
