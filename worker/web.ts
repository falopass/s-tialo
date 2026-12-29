import { handle } from "@astrojs/cloudflare/handler";
import { SEGURIDAD } from "./cabeceras.ts";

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

/**
 * Páginas de Astro. Guarda en la caché del centro de datos las que se declaran `public`, separadas por
 * versión publicada. En la dirección de revisión esa caché no actúa: empieza a servir con el dominio propio.
 */
export async function pagina(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const clave = new URL(request.url);
  clave.searchParams.sort();
  clave.searchParams.set("__v", env.VERSION?.id ?? "local");
  const cache = request.method === "GET" ? caches.default : undefined;
  const guardada = await cache?.match(clave.href).catch(() => undefined);
  if (guardada) return guardada;

  const respuesta = await renderizar(request, env, ctx);
  if (cache && guardable(respuesta))
    ctx.waitUntil(cache.put(clave.href, respuesta.clone()).catch(() => console.warn("Caché de páginas no disponible")));
  return respuesta;
}

/** La página 404 del sitio para una dirección que el Worker resolvió como inexistente. */
export async function noEncontrada(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const pedido = new Request(new URL("/404/", request.url), { headers: request.headers });
  const hecha = await renderizar(pedido, env, ctx);
  const respuesta = new Response(request.method === "HEAD" ? null : hecha.body, { status: 404, headers: hecha.headers });
  respuesta.headers.set("cache-control", "no-store");
  return respuesta;
}
