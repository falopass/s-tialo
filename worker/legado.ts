import fichas from "../data/demos-con-ficha.json";
import { DEMOS_NOINDEX } from "../src/lib/demos.ts";
import { texto } from "./cabeceras.ts";
import { noEncontrada } from "./web.ts";

/** Slug de la demo → slug de su ficha. Va en el código para no leer D1 en cada demo. */
const FICHAS: Record<string, string> = fichas;

const PAGINA_CACHE = "public, max-age=0, s-maxage=43200, stale-while-revalidate=86400";

/** Las descargas de datos que pedía la versión Next: se cortan sin tocar R2. */
const esRsc = (url: URL) => url.pathname.endsWith(".txt") && url.searchParams.has("_rsc");

/** El sitio anterior, tal como quedó publicado. `/demos/` no: es una página nueva. */
export const esLegado = (url: URL) =>
  esRsc(url) || (url.pathname !== "/demos/" && /^\/(demos|_next|sitio|images|dither|rancho-itahue)\//.test(url.pathname));

function claveR2(ruta: string): string | null {
  let clave: string;
  try {
    clave = decodeURIComponent(ruta.slice(1));
  } catch {
    return null;
  }
  if (clave.startsWith("rancho-itahue/")) clave = `demos/_rancho-itahue/${clave.slice("rancho-itahue/".length)}`;
  return clave.endsWith("/") ? `${clave}index.html` : clave;
}

/** Franja estática al final de la demo: es el enlace de la demo a la ficha del directorio. */
const franja = (ficha: string) =>
  `<aside style="display:block;position:static;box-sizing:border-box;width:100%;flex:0 0 auto;margin:0;padding:18px 20px;border-top:6px solid #7a1e2c;background:#f7b512;color:#1a1512;font:700 16px/1.5 system-ui,sans-serif;text-align:center">` +
  `<a href="/empresa/${ficha}/" style="display:inline-block;min-height:24px;color:#1a1512;text-decoration:underline">Este negocio está en Sitiazo: teléfono, dirección y cómo llegar</a></aside>`;

function armar(objeto: R2ObjectBody, ruta: string, version: string): Response {
  const esPagina = ruta.endsWith("/");
  const demo = /^\/demos\/([^/]+)\/$/.exec(ruta)?.[1];
  const cabeceras = new Headers({
    "content-type": objeto.httpMetadata?.contentType ?? (esPagina ? "text/html; charset=utf-8" : "application/octet-stream"),
    "cache-control": esPagina
      ? PAGINA_CACHE
      : ruta.startsWith("/_next/static/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=86400, s-maxage=2592000",
    // En las páginas el ETag lleva la versión: la franja cambia con el código aunque el HTML de R2 no.
    etag: esPagina ? `W/"${objeto.etag}-${version}"` : objeto.httpEtag,
    "x-content-type-options": "nosniff",
  });
  if (demo && DEMOS_NOINDEX.has(demo)) cabeceras.set("x-robots-tag", "noindex, nofollow");

  const respuesta = new Response(objeto.body, { headers: cabeceras });
  const ficha = demo && demo !== "rancho-itahue" && Object.hasOwn(FICHAS, demo) ? FICHAS[demo] : undefined;
  if (!ficha) return respuesta;
  return new HTMLRewriter().on("body", { element: (body) => { body.append(franja(ficha), { html: true }); } }).transform(respuesta);
}

/** 304 si el navegador ya tiene esta versión; sin cuerpo en HEAD. */
function responder(request: Request, respuesta: Response): Response {
  const etag = respuesta.headers.get("etag");
  const pedidos = request.headers.get("if-none-match")?.split(",").map((e) => e.trim().replace(/^W\//, ""));
  if (etag && pedidos?.includes(etag.replace(/^W\//, ""))) {
    void respuesta.body?.cancel();
    return new Response(null, { status: 304, headers: respuesta.headers });
  }
  if (request.method !== "HEAD") return respuesta;
  void respuesta.body?.cancel();
  return new Response(null, { headers: respuesta.headers });
}

export async function legado(request: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return texto(405, "Método no permitido", { allow: "GET, HEAD" });
  const clave = esRsc(url) ? null : claveR2(url.pathname);
  if (clave === null) return texto(404, "No existe");

  const version = env.VERSION?.id ?? "local";
  const esPagina = url.pathname.endsWith("/");
  // Las páginas se guardan por versión publicada; los archivos, no.
  const enCache = url.origin + url.pathname + (esPagina ? `?__v=${encodeURIComponent(version)}` : "");

  let respuesta = await caches.default.match(enCache).catch(() => undefined);
  if (!respuesta) {
    const objeto = await env.MEDIA.get(clave);
    if (!objeto) return esPagina ? noEncontrada(request, env, ctx) : texto(404, "No existe");
    respuesta = armar(objeto, url.pathname, version);
    if (request.method === "GET")
      ctx.waitUntil(caches.default.put(enCache, respuesta.clone()).catch(() => console.warn("Caché de demos no disponible")));
  }
  return responder(request, respuesta);
}
