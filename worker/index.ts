import { api } from "./api.ts";
import { texto } from "./cabeceras.ts";
import { esLegado, legado } from "./legado.ts";
import { redireccion } from "./redirecciones.ts";
import { pagina } from "./web.ts";

/** El orden importa: redirecciones, sitio anterior (R2), API y páginas nuevas. */
function atender(request: Request, url: URL, env: Env, ctx: ExecutionContext): Response | Promise<Response> {
  const destino = redireccion(url);
  if (destino) return new Response(null, { status: 301, headers: { location: destino } });
  if (esLegado(url)) return legado(request, url, env, ctx);
  if (url.pathname.startsWith("/api/")) return api(request, url, env, ctx);
  return pagina(request, env, ctx);
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    let respuesta: Response;
    try {
      respuesta = await atender(request, url, env, ctx);
    } catch (error) {
      console.error(JSON.stringify({ evento: "peticion_fallo", tipo: error instanceof Error ? error.name : "desconocido" }));
      respuesta = texto(503, "No disponible. Inténtalo en un rato.", { "retry-after": "120" });
    }
    if (url.hostname === "sitiazo.cl") return respuesta;
    const copia = new Response(respuesta.body, respuesta);
    copia.headers.set("x-robots-tag", "noindex, nofollow");
    return copia;
  },
} satisfies ExportedHandler<Env>;
