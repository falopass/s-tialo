/** Solo direcciones que responden 200 y se indexan: las mismas reglas que usan las páginas. */
import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { detailedCases } from "../../contenido/cases.ts";
import { guias, rutaGuia } from "../../contenido/guias.ts";
import { posts } from "../../contenido/posts.ts";
import { rubrosPublicados } from "../../contenido/rubros.ts";
import { demos, DEMOS_NOINDEX } from "../../lib/demos.ts";
import { MIN_RUBRO_REGION, type Conteo } from "../../lib/conteos.ts";
import { ahoraEnChile, comunasConFarmacias, rutaFarmacias } from "../../lib/farmacias.ts";
import { completas, leer } from "../../lib/empresas.ts";
import { comunaPorCut, regionPorId, rubroPorSlug, rutaComuna, rutaRegion, rutaRubro, rutaRubroComuna, rutaRubroRegion } from "../../lib/lugares.ts";
import { POR_SITEMAP, sinDatos, urlset } from "../../lib/sitemap.ts";

/** Fechas reales del último cambio de las páginas que vienen del sitio anterior. */
const ANTERIOR = "2026-10-23";
const REVISADAS = "2026-12-30";

const principal = () => [
  ...["/", "/directorio/", "/publicar-empresa/"].map((ruta) => ({ ruta })),
  ...[
    "/privacidad/", "/terminos/", "/sobre/", "/preguntas-frecuentes/", "/planes/", "/diseno-web/", "/demos/",
    "/guias/", "/casos/", "/casos/rancho-itahue/", ...detailedCases.map((c) => `/casos/${c.slug}/`),
  ].map((ruta) => ({ ruta, fecha: REVISADAS })),
  ...[
    "/como-funciona/", "/blog/", "/contacto/", "/paginas-web-para/", "/rancho-itahue/",
    ...rubrosPublicados(demos).map((r) => `/paginas-web-para/${r.slug}/`),
  ].map((ruta) => ({ ruta, fecha: ANTERIOR })),
  ...guias.map((g) => ({ ruta: rutaGuia(g), fecha: g.revisada })),
  ...posts.map((p) => ({ ruta: `/blog/${p.slug}/`, fecha: p.actualizado ?? p.dateISO })),
];

async function conteos(condicion: string): Promise<Conteo[] | null> {
  const datos = await leer(env.DB, [env.DB.prepare(`SELECT rubro, lugar, n, completas FROM conteos WHERE ${condicion} LIMIT 45000`)]);
  return datos && (datos[0] as Conteo[]);
}

async function rubros() {
  const filas = await conteos("lugar = 'cl' AND rubro <> '*' AND n >= 5");
  return filas?.flatMap((c) => {
    const rubro = rubroPorSlug.get(c.rubro);
    return rubro ? [{ ruta: rutaRubro(rubro) }] : [];
  });
}

/** /rubro/<rubro>/<region>/ se suma por comuna, igual que en la página. */
async function rubrosRegiones() {
  const filas = await conteos("lugar < 'a' AND rubro <> '*'");
  const suma = new Map<string, number>();
  for (const c of filas ?? []) {
    const llave = `${c.rubro}/${comunaPorCut.get(c.lugar)?.region}`;
    suma.set(llave, (suma.get(llave) ?? 0) + c.n);
  }
  return filas && [...suma].flatMap(([llave, n]) => {
    const [slug = "", id] = llave.split("/");
    const rubro = rubroPorSlug.get(slug);
    const region = regionPorId.get(Number(id));
    return n >= MIN_RUBRO_REGION && rubro && region ? [{ ruta: rutaRubroRegion(rubro, region) }] : [];
  });
}

async function lugares() {
  const filas = await conteos("lugar <> 'cl' AND (n >= 3 OR (rubro <> '*' AND n = 2 AND completas >= 1))");
  return filas?.flatMap((c) => {
    const comuna = comunaPorCut.get(c.lugar);
    if (c.rubro === "*") {
      if (comuna) return [{ ruta: rutaComuna(comuna) }];
      const region = regionPorId.get(Number(c.lugar.slice(1)));
      return region ? [{ ruta: rutaRegion(region) }] : [];
    }
    const rubro = rubroPorSlug.get(c.rubro);
    return rubro && comuna ? [{ ruta: rutaRubroComuna(rubro, comuna) }] : [];
  });
}

async function empresas(parte: number) {
  const datos = await leer(env.DB, [completas(env.DB, parte, POR_SITEMAP)]);
  return datos && (datos[0] as { slug: string; verificado_el: string }[]).map((e) => ({ ruta: `/empresa/${e.slug}/`, fecha: e.verificado_el }));
}

export const GET: APIRoute = async ({ params }) => {
  const nombre = params.nombre ?? "";
  if (nombre === "principal") return urlset(principal());
  // Los turnos cambian cada día: la fecha es la de hoy.
  if (nombre === "farmacias") return urlset(["/farmacias-de-turno/", ...comunasConFarmacias.map(rutaFarmacias)].map((ruta) => ({ ruta, fecha: ahoraEnChile().dia })));
  if (nombre === "demos") return urlset(demos.filter((d) => !DEMOS_NOINDEX.has(d.slug)).map((d) => ({ ruta: `/demos/${d.slug}/`, fecha: d.nueva ? d.creado : ANTERIOR })));

  const parte = Number(/^empresas-([1-9]\d{0,2})$/.exec(nombre)?.[1] ?? 0);
  const listas = { rubros, "rubros-regiones": rubrosRegiones, lugares };
  const lista = Object.hasOwn(listas, nombre) ? listas[nombre as keyof typeof listas] : undefined;
  if (!lista && !parte) return new Response("No existe", { status: 404 });
  const entradas = await (lista ? lista() : empresas(parte));
  if (!entradas) return sinDatos();
  if (parte && !entradas.length) return new Response("No existe", { status: 404 });
  return urlset(entradas);
};
