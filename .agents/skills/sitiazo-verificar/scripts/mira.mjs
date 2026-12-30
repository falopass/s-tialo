// Capturas y medidas con el navegador de Cloudflare: no abre nada en el PC.
// Uso: mira.mjs /demos/<slug>/ [/otra/…] [--anchos 390,1440] [--base https://sitiazo.cl] [--sale tmp/mira]
// Sin --base usa la vista previa de la rama. Con MSYS (Git Bash) antepone MSYS_NO_PATHCONV=1.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { arg, cf, vistaPrevia } from "./nube.mjs";

const rutas = process.argv.slice(2).filter((a) => a.startsWith("/"));
if (!rutas.length) throw new Error("Falta la ruta, por ejemplo /demos/<slug>/");
const anchos = arg("--anchos", "390,1440").split(",").map(Number);
const base = (arg("--base") ?? (await vistaPrevia())).replace(/\/$/, "");
const sale = arg("--sale", join("tmp", "mira"));
mkdirSync(sale, { recursive: true });

// Baja hasta el final para que cargue lo diferido, vuelve arriba y deja las medidas en <html>.
const MEDIR = `(async () => {
  const espera = (ms) => new Promise((f) => setTimeout(f, ms)), raiz = document.documentElement;
  for (let y = 0; y < raiz.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await espera(60); }
  scrollTo(0, 0); await espera(300);
  const ve = (e) => { const c = e.getBoundingClientRect(); return c.width > 0 && c.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const nombre = (e) => (e.getAttribute("aria-label") || e.textContent || e.src || e.tagName).trim().replace(/\\s+/g, " ").slice(0, 50);
  const todos = [...document.body.querySelectorAll("*")].filter(ve);
  const tocables = todos.filter((e) => e.matches("a, button, input, select, summary"));
  const pie = document.querySelector("footer");
  raiz.setAttribute("data-medidas", JSON.stringify({
    titulo: document.title, h1: document.querySelectorAll("h1").length,
    desborde: raiz.scrollWidth - raiz.clientWidth,
    seSalen: todos.filter((e) => e.getBoundingClientRect().right > raiz.clientWidth + 1 && !e.closest("svg")).slice(0, 6).map(nombre),
    fotosRotas: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    sinAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.src),
    botonesAltos: innerWidth < 768 ? tocables.filter((e) => e.offsetHeight > 56 && e.textContent.trim() && !e.querySelector("img")).slice(0, 6).map((e) => nombre(e) + " " + e.offsetHeight) : [],
    tocablesChicos: tocables.filter((e) => e.offsetHeight < 24).slice(0, 6).map(nombre),
    letraChica: [...new Set(todos.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(nombre))].slice(0, 6),
    altoPie: pie ? pie.offsetHeight : null, alto: raiz.scrollHeight,
  }));
})()`;

async function mirar(ruta, ancho) {
  const movil = ancho < 768;
  const r = await cf("browser-rendering/snapshot", {
    url: base + ruta,
    viewport: { width: ancho, height: movil ? 844 : 900, isMobile: movil, hasTouch: movil },
    gotoOptions: { waitUntil: "networkidle2", timeout: 45000 },
    addScriptTag: [{ content: MEDIR }],
    waitForSelector: { selector: "html[data-medidas]", timeout: 20000 },
    screenshotOptions: { fullPage: true },
  });
  const archivo = join(sale, `${ruta.replace(/^\/|\/$/g, "").replaceAll("/", "_") || "inicio"}-${ancho}.png`);
  writeFileSync(archivo, Buffer.from(r.screenshot, "base64"));
  const medidas = /data-medidas="([^"]*)"/.exec(r.content)?.[1].replaceAll("&quot;", '"').replaceAll("&amp;", "&");
  return `${ruta} a ${ancho} px → ${archivo}\n${medidas ? JSON.stringify(JSON.parse(medidas), (_, v) => (Array.isArray(v) && !v.length ? undefined : v)) : "sin medidas"}`;
}

const pedidos = rutas.flatMap((ruta) => anchos.map((ancho) => [ruta, ancho]));
let mal = false;
// De a tres: es lo que admite el navegador de Cloudflare sin rechazar pedidos.
for (let i = 0; i < pedidos.length; i += 3)
  for (const hecho of await Promise.allSettled(pedidos.slice(i, i + 3).map((p) => mirar(...p)))) {
    mal ||= hecho.status === "rejected";
    console.log(hecho.status === "fulfilled" ? hecho.value : `Falló: ${hecho.reason.message}`);
  }
process.exitCode = mal ? 1 : 0;
