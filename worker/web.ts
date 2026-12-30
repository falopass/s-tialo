import { handle } from "@astrojs/cloudflare/handler";
import { regionPorSlug, rubroPorSlug } from "../src/lib/lugares.ts";
import { paginaPedida } from "../src/lib/textos.ts";
import { SEGURIDAD, texto } from "./cabeceras.ts";
import { excedido } from "./limite.ts";

const guardable = (respuesta: Response) =>
  respuesta.status === 200 && !respuesta.headers.has("set-cookie") && /\bpublic\b/.test(respuesta.headers.get("cache-control") ?? "");

async function renderizar(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const hecha = await handle(request, env, ctx);
  const respuesta = new Response(hecha.body, hecha);
  for (const [nombre, valor] of Object.entries(SEGURIDAD)) respuesta.headers.set(nombre, valor);
  respuesta.headers.set("x-content-type-options", "nosniff");
  respuesta.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  return respuesta;
}

/** Los parámetros que lee cada ruta. Con cualquier otro (utm, fbclid) sale la misma página guardada. */
function parametros(ruta: string): string[] {
  if (ruta === "/buscar/") return ["q"];
  if (ruta === "/publicar-empresa/") return ["empresa", "tipo"];
  if (ruta === "/ir/") return ["rubro", "comuna", "q"];
  // Solo /<rubro>/<comuna>/ y /<region>/<comuna>/ se paginan.
  const [, primero = "", segundo] = ruta.split("/");
  return segundo && (rubroPorSlug.has(primero) || regionPorSlug.has(primero)) ? ["p"] : [];
}

/** Cuánto más que su `s-maxage` vive una copia con `stale-while-revalidate`, para servirla vencida mientras se renueva. */
const MARGEN = 86_400;
/** Cabeceras internas de la copia guardada: el visitante no las ve. */
const ORIGINAL = "x-guardada-cache-control";
const CREADA = "x-guardada-el";
const vigencia = (cacheControl: string) => Number(/s-maxage=(\d+)/.exec(cacheControl)?.[1] ?? 0);

/** La Cache API no entiende `stale-while-revalidate`: la copia vive más y anota cuándo se hizo. */
function guardar(clave: string, respuesta: Response): Promise<void> {
  const original = respuesta.headers.get("cache-control") ?? "";
  const copia = new Response(respuesta.body, respuesta);
  // Sin esa marca (farmacias de turno) nunca se sirve vencida.
  const margen = original.includes("stale-while-revalidate") ? MARGEN : 0;
  copia.headers.set("cache-control", `public, max-age=${vigencia(original) + margen}`);
  copia.headers.set(ORIGINAL, original);
  copia.headers.set(CREADA, String(Date.now()));
  return caches.default.put(clave, copia).catch(() => console.warn("Caché de páginas no disponible"));
}

async function renovar(pedido: Request, clave: string, env: Env, ctx: ExecutionContext): Promise<void> {
  try {
    const nueva = await renderizar(pedido, env, ctx);
    // Con un 5xx la copia queda como está.
    if (guardable(nueva)) await guardar(clave, nueva);
    // La página ya no existe: la copia no puede seguir respondiendo por ella.
    else if (nueva.status === 404) await caches.default.delete(clave);
  } catch {
    console.warn("No se pudo renovar una página guardada");
  }
}

/** La página desde la caché del centro de datos, aunque esté vencida; si no está, se arma y se guarda. */
async function desdeCache(pedido: Request, clave: string, env: Env, ctx: ExecutionContext): Promise<Response> {
  const guardada = await caches.default.match(clave).catch(() => undefined);
  if (!guardada) {
    const hecha = await renderizar(pedido, env, ctx);
    if (guardable(hecha)) ctx.waitUntil(guardar(clave, hecha.clone()));
    return hecha;
  }
  const respuesta = new Response(guardada.body, guardada);
  const original = respuesta.headers.get(ORIGINAL) ?? "";
  if (Date.now() - Number(respuesta.headers.get(CREADA)) > vigencia(original) * 1000) ctx.waitUntil(renovar(pedido, clave, env, ctx));
  respuesta.headers.set("cache-control", original);
  respuesta.headers.delete(ORIGINAL);
  respuesta.headers.delete(CREADA);
  return respuesta;
}

/**
 * Páginas de Astro. Guarda en la caché del centro de datos las que se declaran `public`, separadas por
 * versión publicada.
 */
export async function pagina(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return renderizar(request, env, ctx);
  const url = new URL(request.url);
  if (url.pathname === "/buscar/" && url.searchParams.get("q") && (await excedido(env.LIMITE_BUSCAR, request)))
    return texto(429, "Demasiadas búsquedas. Espera un minuto.", { "retry-after": "60" });

  // Se copia la dirección y se vacía la consulta: una ruta que empiece con "//" no cambia de dominio.
  const limpia = new URL(url);
  limpia.search = "";
  for (const nombre of parametros(url.pathname)) {
    // Una página que no es número, o la primera, es la dirección sin `p`.
    const valor = nombre === "p" ? (paginaPedida(url) > 1 ? String(paginaPedida(url)) : null) : url.searchParams.get(nombre);
    if (valor !== null) limpia.searchParams.set(nombre, valor);
  }
  // La página se arma solo con lo que va en la llave: lo guardado no puede depender de lo que sobra.
  const pedido = new Request(limpia, { headers: request.headers });
  const clave = new URL(limpia);
  clave.searchParams.set("__v", env.VERSION?.id ?? "local");

  const respuesta = await desdeCache(pedido, clave.href, env, ctx);
  if (request.method !== "HEAD") return respuesta;
  void respuesta.body?.cancel();
  return new Response(null, respuesta);
}

/** La página 404 del sitio para una dirección que el Worker resolvió como inexistente. */
export async function noEncontrada(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const pedido = new Request(new URL("/404/", request.url), { headers: request.headers });
  const hecha = await renderizar(pedido, env, ctx);
  const respuesta = new Response(request.method === "HEAD" ? null : hecha.body, { status: 404, headers: hecha.headers });
  respuesta.headers.set("cache-control", "no-store");
  return respuesta;
}
