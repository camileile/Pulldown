# Pulldown para o navegador

Extensão do Pulldown para Chrome, Edge, Brave, Opera e outros navegadores
baseados em Chromium (versão 116 ou mais nova).

- **Clique direito num vídeo**: em páginas de vídeo do YouTube, TikTok,
  Instagram e X aparece **"Baixar este vídeo com Pulldown"**. Em qualquer site,
  num link para um desses vídeos, aparece **"Baixar o vídeo deste link com
  Pulldown"**. A janelinha da extensão abre com o link já analisado.
- **Janelinha no ícone**: funciona como o site. Cola o link (ou usa o da aba
  aberta, que já vem preenchido), escolhe MP4 ou MP3 e a qualidade, e baixa.
- **O download continua com a janelinha fechada.** A porcentagem aparece no
  ícone da extensão e o arquivo vai para o gerenciador de downloads do
  navegador, com o botão "Mostrar na pasta".

> No YouTube, o primeiro clique direito em cima do player abre o menu do
> próprio YouTube. Clique direito de novo (ou fora do player) para ver o menu
> do navegador com a opção do Pulldown.

## Instalar em modo desenvolvedor

1. Abra `chrome://extensions` (no Edge, `edge://extensions`).
2. Ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha esta pasta `extension/`.
4. Fixe o ícone do Pulldown na barra de ferramentas.

Depois de editar algum arquivo, clique em **Recarregar** no cartão da extensão.

## Servidor

Por padrão a extensão usa a API oficial (`https://pulldown-api.vercel.app`).
Em **Configurar** (ou nas opções da extensão) dá para trocar pelo servidor
local (`http://localhost:8000`) ou por outra API em HTTPS; nesse caso o
navegador pede permissão para acessar o novo endereço.

Valem os limites do servidor. Na API oficial: 150 MiB por arquivo e 5 minutos
por conexão.

## Como funciona

| Arquivo | Papel |
| --- | --- |
| `manifest.json` | Manifest V3: permissões, ícones, popup e service worker |
| `background.js` | Service worker: menus de contexto, estado do download, selo no ícone e entrega ao `chrome.downloads` |
| `offscreen.js` | Documento offscreen: faz o `POST /api/download/stream`, lê o progresso e junta os bytes num blob |
| `popup.html` / `popup.js` / `popup.css` | A janelinha: análise, formato, qualidade e progresso |
| `options.html` / `options.js` | Escolha do servidor |
| `lib/shared.js` | Plataformas aceitas, configurações, formatação e tipos de mensagem |

A transferência roda num documento offscreen porque o service worker pode ser
desligado pelo navegador depois de 30 segundos sem eventos e não consegue criar
URLs `blob:`. O documento offscreen continua vivo até o arquivo ser gravado e
depois é fechado. O estado do download fica em `chrome.storage.session`, então
a janelinha mostra o progresso mesmo se for fechada e aberta de novo.

As páginas da extensão têm permissão de host para a API, então as requisições
não dependem de CORS: a API não precisa de nenhuma mudança.

### Permissões

| Permissão | Para quê |
| --- | --- |
| `contextMenus` | Opção "Baixar com Pulldown" no clique direito |
| `downloads` | Entregar o arquivo ao gerenciador de downloads |
| `offscreen` | Receber o arquivo mesmo com a janelinha fechada |
| `storage` | Guardar o servidor escolhido e o estado do download |
| `activeTab` | Preencher o link do vídeo da aba aberta quando você clica no ícone |
| Hosts da API | Falar com a API oficial ou local, sem CORS |

A extensão não lê o conteúdo das páginas, não usa cookies e não manda nada para
outro lugar além da API configurada.

## Publicar

Para a Chrome Web Store ou a loja do Edge, compacte o conteúdo desta pasta
(não a pasta em si) num `.zip` e envie no painel de desenvolvedor da loja. Antes
de cada envio, aumente o `version` no `manifest.json`.
