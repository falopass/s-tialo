import type { APIRoute } from "astro";
import { SITE } from "../config.ts";

export const GET: APIRoute = () =>
  // Los buscadores con IA que citan sus fuentes llevan grupo propio, con las mismas reglas que el resto.
  new Response(`${["*", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot"].map((bot) => `User-agent: ${bot}\n`).join("")}Allow: /\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=0, s-maxage=86400" },
  });
