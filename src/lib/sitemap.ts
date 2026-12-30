import { SITE } from "../config.ts";
import { CACHE_DIRECTORIO } from "./textos.ts";

export const POR_SITEMAP = 5000;

const xml = (cuerpo: string) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${cuerpo}\n`, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": CACHE_DIRECTORIO },
  });
const escapar = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const loc = (ruta: string) => `<loc>${escapar(new URL(ruta, SITE.url).href)}</loc>`;

export const urlset = (entradas: { ruta: string; fecha?: string }[]) =>
  xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entradas
      .map((e) => `<url>${loc(e.ruta)}${e.fecha ? `<lastmod>${e.fecha.slice(0, 10)}</lastmod>` : ""}</url>`)
      .join("\n")}\n</urlset>`,
  );

export const indice = (rutas: string[]) =>
  xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rutas.map((r) => `<sitemap>${loc(r)}</sitemap>`).join("\n")}\n</sitemapindex>`);

/** Sin D1 no hay sitemap: 503 para que el buscador vuelva, nunca uno vacío. */
export const sinDatos = () => new Response("No disponible", { status: 503, headers: { "retry-after": "120", "cache-control": "no-store" } });
