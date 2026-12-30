import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { conteosDeLugar, type Conteo } from "../lib/conteos.ts";
import { leer } from "../lib/empresas.ts";
import { indice, POR_SITEMAP, sinDatos } from "../lib/sitemap.ts";

export const GET: APIRoute = async () => {
  const datos = await leer(env.DB, [conteosDeLugar(env.DB, "cl")]);
  if (!datos) return sinDatos();
  const completas = (datos[0] as Conteo[]).find((c) => c.rubro === "*")?.completas ?? 0;
  const empresas = Array.from({ length: Math.ceil(completas / POR_SITEMAP) }, (_, i) => `empresas-${i + 1}`);
  return indice(["principal", "rubros", "rubros-regiones", "lugares", "farmacias", ...empresas, "demos"].map((n) => `/sitemaps/${n}.xml`));
};
