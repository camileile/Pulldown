import { DEFAULT_SETTINGS, getSettings, normalizeBaseUrl } from "./lib/shared.js";

const LOCAL = { apiUrl: "http://localhost:8000", siteUrl: "http://localhost:3000" };
const api = document.getElementById("api");
const site = document.getElementById("site");
const notice = document.getElementById("notice");

function show(tone, word, text) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = word;
  p.append(strong, text);
  notice.replaceChildren(p);
  notice.className = `notice ${tone}`;
  notice.hidden = false;
}

/** Custom HTTPS servers need host access granted by the user. */
async function ensureAccess(origin) {
  const builtIn = [DEFAULT_SETTINGS.apiUrl, LOCAL.apiUrl, "http://127.0.0.1:8000"];
  if (builtIn.includes(origin)) return true;
  if (!origin.startsWith("https://")) return false;
  return chrome.permissions.request({ origins: [`${origin}/*`] });
}

async function save(apiUrl, siteUrl) {
  const apiOrigin = normalizeBaseUrl(apiUrl);
  const siteOrigin = normalizeBaseUrl(siteUrl);
  if (!apiOrigin || !siteOrigin) {
    show("danger", "Não deu.", "Usa endereços completos, com http:// ou https://.");
    return;
  }
  if (!(await ensureAccess(apiOrigin))) {
    show("danger", "Não deu.", "Sem permissão para acessar esse servidor. Use HTTPS e aceite o pedido do navegador.");
    return;
  }
  await chrome.storage.sync.set({ apiUrl: apiOrigin, siteUrl: siteOrigin });
  api.value = apiOrigin;
  site.value = siteOrigin;
  show("success", "Pronto.", "Configurações salvas.");
}

document.getElementById("form").addEventListener("submit", (event) => {
  event.preventDefault();
  void save(api.value, site.value);
});
document.getElementById("local").addEventListener("click", () => save(LOCAL.apiUrl, LOCAL.siteUrl));
document.getElementById("reset").addEventListener("click", () =>
  save(DEFAULT_SETTINGS.apiUrl, DEFAULT_SETTINGS.siteUrl),
);

const current = await getSettings();
api.value = current.apiUrl;
site.value = current.siteUrl;
