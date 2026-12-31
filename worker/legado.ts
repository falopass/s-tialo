import fichas from "../data/demos-con-ficha.json";
import listados from "../data/demos-listado.json";
import { DEMOS_NOINDEX, DEMOS_NUEVAS } from "../src/lib/demos.ts";
import { comunaPorSlug, rubroPorSlug } from "../src/lib/lugares.ts";
import { resumenOg } from "../src/lib/textos.ts";
import { texto } from "./cabeceras.ts";
import { decodificar } from "./redirecciones.ts";
import { noEncontrada } from "./web.ts";

/** Slug de la demo → slug de su ficha. Va en el código para no leer D1 en cada demo. */
const FICHAS: Record<string, string> = fichas;
/** Slug de la demo → listado del directorio donde está su negocio: «rubro/comuna» o «rubro/<rubro>». */
const LISTADOS: Record<string, string> = listados;
const propio = (mapa: Record<string, string>, demo: string) => (Object.hasOwn(mapa, demo) ? mapa[demo] : undefined);

function enlaceListado(demo: string): string {
  const [a = "", b = ""] = (propio(LISTADOS, demo) ?? "").split("/");
  const rubro = rubroPorSlug.get(a === "rubro" ? b : a);
  const comuna = comunaPorSlug.get(b);
  if (!rubro || (a !== "rubro" && !comuna)) return "";
  return `<br><a href="/${a}/${b}/" style="${ENLACE}">${rubro.nombre} en ${a === "rubro" ? "Chile" : comuna?.nombre}</a>`;
}

const PAGINA_CACHE = "public, max-age=0, s-maxage=43200, stale-while-revalidate=86400";

/** Las descargas de datos que pedía la versión Next: se cortan sin tocar R2. */
const esRsc = (url: URL) => url.pathname.endsWith(".txt") && url.searchParams.has("_rsc");

/** El sitio anterior, tal como quedó publicado. `/demos/` y las demos hechas en este sitio, no. */
export const esLegado = (url: URL) =>
  esRsc(url) ||
  (url.pathname !== "/demos/" &&
    /^\/(demos|_next|sitio|images|dither|rancho-itahue)\//.test(url.pathname) &&
    !DEMOS_NUEVAS.has(/^\/demos\/([^/]+)\/$/.exec(url.pathname)?.[1] ?? ""));

/** `ruta` llega sin codificar. */
function claveR2(ruta: string): string {
  let clave = ruta.slice(1);
  if (clave.startsWith("rancho-itahue/")) clave = `demos/_rancho-itahue/${clave.slice("rancho-itahue/".length)}`;
  return clave.endsWith("/") ? `${clave}index.html` : clave;
}

const ENLACE = "display:inline-block;min-height:24px;color:#1a1512;text-decoration:underline";

/**
 * Franja estática al final de la demo: enlaza a la ficha del directorio y al listado de su rubro. Deja 88px
 * abajo para que el botón flotante de la demo no la tape.
 */
const franja = (ficha: string, demo: string) =>
  `<aside style="display:block;position:static;box-sizing:border-box;width:100%;flex:0 0 auto;margin:0;padding:18px 20px 88px;border-top:6px solid #7a1e2c;background:#f7b512;color:#1a1512;font:700 16px/1.5 system-ui,sans-serif;text-align:center">` +
  `<a href="/empresa/${ficha}/" style="${ENLACE}">Este negocio está en Sitiazo: teléfono, dirección y cómo llegar</a>${enlaceListado(demo)}</aside>`;

/** Las demos anteriores traen descripciones para compartir que WhatsApp corta: aquí quedan en 118 caracteres. */
const acortar = {
  element(meta: Element) {
    const texto = meta.getAttribute("content") ?? "";
    if (texto.length > 118) meta.setAttribute("content", resumenOg(texto));
  },
};

const CORREO_VIEJO = "hola@sitiazo.cl";
const CORREO = "contacto@sitiazo.cl";
/** El dato de Next que trae el correo: declara su largo en bytes («4:T677,») y el texto viene en el `push` siguiente. */
const DATO_CON_CORREO = /:T([0-9a-f]+),("\]\)<\/script><script>self\.__next_f\.push\(\[1,"(?:(?!<\/script>)[\s\S])*?)hola@sitiazo\.cl/g;

/** El HTML guardado en R2 trae un correo que no existe. Se cambia al servir y se corrige el largo, o la página no hidrata. */
function corregirCorreo(html: string): string {
  if (!html.includes(CORREO_VIEJO)) return html;
  const mas = CORREO.length - CORREO_VIEJO.length;
  return html
    .replace(DATO_CON_CORREO, (_, largo: string, medio: string) => `:T${(parseInt(largo, 16) + mas).toString(16)},${medio}${CORREO}`)
    .replaceAll(CORREO_VIEJO, CORREO);
}

async function armar(objeto: R2ObjectBody, ruta: string, version: string): Promise<Response> {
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

  const respuesta = new Response(esPagina ? corregirCorreo(await objeto.text()) : objeto.body, { headers: cabeceras });
  if (!demo || demo === "rancho-itahue") return respuesta;
  const reescribe = new HTMLRewriter().on('meta[property="og:description"]', acortar).on('meta[name="twitter:description"]', acortar);
  const ficha = propio(FICHAS, demo);
  if (ficha) reescribe.on("body", { element: (body) => { body.append(franja(ficha, demo), { html: true }); } });
  return reescribe.transform(respuesta);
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
  // Se busca y se compara sin codificar.
  const ruta = esRsc(url) ? null : decodificar(url.pathname);
  if (ruta === null) return texto(404, "No existe");
  const clave = claveR2(ruta);

  const version = env.VERSION?.id ?? "local";
  const esPagina = ruta.endsWith("/");
  const noEsta = () => (esPagina ? noEncontrada(request, env, ctx) : texto(404, "No existe"));
  // R2 no admite llaves de más de 1.024 bytes.
  if (new TextEncoder().encode(clave).length > 1024) return noEsta();
  // Las páginas se guardan por versión publicada; los archivos, no.
  const enCache = url.origin + url.pathname + (esPagina ? `?__v=${encodeURIComponent(version)}` : "");

  let respuesta = await caches.default.match(enCache).catch(() => undefined);
  if (!respuesta) {
    const objeto = await env.MEDIA.get(clave);
    if (!objeto) return noEsta();
    respuesta = await armar(objeto, ruta, version);
    if (request.method === "GET")
      ctx.waitUntil(caches.default.put(enCache, respuesta.clone()).catch(() => console.warn("Caché de demos no disponible")));
  }
  return responder(request, respuesta);
}
