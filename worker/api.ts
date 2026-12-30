/** /api/: búsqueda, clics, altas, resumen del directorio y cantidades del letrero. */
import { conteosDeLugar, conteosDeRegiones, conteosDeRubro, type Conteo } from "../src/lib/conteos.ts";
import { buscar, consultaFts, idPorSlug, type Resumen } from "../src/lib/empresas.ts";
import { comunaPorCut, comunaPorSlug, regionPorId, rubroPorSlug } from "../src/lib/lugares.ts";
import { avisar } from "./aviso.ts";
import { SEGURIDAD } from "./cabeceras.ts";
import { excedido } from "./limite.ts";

const TIPOS_CLIC = new Set(["tel", "wa", "web", "mapa", "ig", "fb"]);
const TIPOS_ALTA = new Set(["alta", "correccion", "reclamo"]);
const SLUG = /^[a-z0-9-]{1,160}$/;
/** Campos del formulario de alta: largo mínimo y máximo. */
const CAMPOS = {
  negocio: [2, 120],
  rubro: [0, 60],
  comuna: [0, 60],
  direccion: [0, 160],
  telefono: [0, 40],
  web: [0, 200],
  mensaje: [0, 1500],
  nombre_contacto: [2, 80],
  contacto: [5, 120],
} as const;

const CABECERAS = { ...SEGURIDAD, "content-type": "application/json; charset=utf-8", "x-content-type-options": "nosniff", "x-robots-tag": "noindex" };

const json = (datos: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(datos), { status, headers: { ...CABECERAS, "cache-control": "no-store", ...extra } });
const fallo = (status: number, mensaje: string, extra: Record<string, string> = {}) => json({ error: mensaje }, status, extra);
const publico = (datos: unknown, segundos: number) => json(datos, 200, { "cache-control": `public, max-age=60, s-maxage=${segundos}` });

/** Guarda en la caché del centro de datos una lectura que se declara pública. */
async function conCache(clave: string, ctx: ExecutionContext, armar: () => Promise<Response>): Promise<Response> {
  const guardada = await caches.default.match(clave).catch(() => undefined);
  if (guardada) return guardada;
  const respuesta = await armar();
  if (respuesta.status === 200) ctx.waitUntil(caches.default.put(clave, respuesta.clone()).catch(() => console.warn("Caché de API no disponible")));
  return respuesta;
}

/** Lee el cuerpo sin pasar de `max` bytes, con o sin content-length. */
async function leerCuerpo(request: Request, max: number): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > max) return null;
  if (!request.body) return "";
  const lector = (request.body as ReadableStream<Uint8Array>).getReader();
  const decodificador = new TextDecoder();
  let texto = "";
  let total = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) return texto + decodificador.decode();
    total += value.byteLength;
    if (total > max) {
      await lector.cancel();
      return null;
    }
    texto += decodificador.decode(value, { stream: true });
  }
}

/** Los formularios y los clics solo se aceptan desde el propio sitio. */
const mismoOrigen = (request: Request, url: URL) => request.headers.get("origin") === url.origin;

/** Las direcciones de prueba leen la base real, pero no escriben en ella. */
const dePrueba = (url: URL) => url.hostname !== "sitiazo.cl";

const demasiados = () => fallo(429, "Demasiados intentos. Espera un minuto.", { "retry-after": "60" });

async function apiBuscar(request: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (await excedido(env.LIMITE_BUSCAR, request)) return demasiados();
  const fts = consultaFts((url.searchParams.get("q") ?? "").slice(0, 60));
  if (!fts) return publico({ resultados: [] }, 3600);
  return conCache(`${url.origin}/api/buscar?q=${encodeURIComponent(fts)}&__v=${env.VERSION?.id ?? "local"}`, ctx, async () => {
    const { results } = await buscar(env.DB, fts, 8).all<Resumen>();
    return publico(
      {
        resultados: results.map((e) => {
          const comuna = comunaPorCut.get(e.cut);
          return { nombre: e.nombre, rubro: rubroPorSlug.get(e.rubro)?.nombre ?? e.rubro, comuna: comuna?.nombre ?? "", url: `/empresa/${e.slug}/` };
        }),
      },
      3600,
    );
  });
}

async function apiClic(request: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (!mismoOrigen(request, url)) return fallo(403, "Origen no permitido");
  if (await excedido(env.LIMITE_CLIC, request)) return demasiados();
  const cuerpo = await leerCuerpo(request, 500);
  if (cuerpo === null) return fallo(413, "Demasiado grande");
  type Clic = { slug?: unknown; tipo?: unknown } | null;
  let datos: Clic;
  try {
    datos = JSON.parse(cuerpo) as Clic;
  } catch {
    return fallo(400, "JSON no válido");
  }
  const { slug, tipo } = datos ?? {};
  if (typeof slug !== "string" || !SLUG.test(slug) || typeof tipo !== "string" || !TIPOS_CLIC.has(tipo)) return fallo(400, "Datos no válidos");
  const empresa = await idPorSlug(env.DB, slug).first<{ id: number }>();
  if (!empresa) return fallo(404, "La empresa no existe");
  if (dePrueba(url)) return new Response(null, { status: 204, headers: CABECERAS });
  // Solo el total por día: ni IP ni navegador.
  const dia = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(new Date());
  ctx.waitUntil(
    env.DB.prepare(
      "INSERT INTO metricas_diarias (dia, empresa_id, tipo, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (dia, empresa_id, tipo) DO UPDATE SET n = n + 1",
    )
      .bind(dia, empresa.id, tipo)
      .run()
      .catch(() => console.warn("Clic no guardado")),
  );
  return new Response(null, { status: 204, headers: CABECERAS });
}

async function apiAlta(request: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (!mismoOrigen(request, url)) return fallo(403, "Origen no permitido");
  if (await excedido(env.LIMITE_ALTA, request)) return demasiados();
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return fallo(415, "Formato no admitido");
  const cuerpo = await leerCuerpo(request, 20_000);
  if (cuerpo === null) return fallo(413, "El mensaje es demasiado largo");
  const form = new URLSearchParams(cuerpo);
  const limpio = (nombre: string) => (form.get(nombre) ?? "").replace(/\p{Cc}+/gu, " ").trim();

  const tipo = limpio("tipo");
  if (!TIPOS_ALTA.has(tipo)) return fallo(400, "Elige qué quieres hacer");
  // Se acepta el slug o la dirección completa de la ficha.
  const empresa = limpio("empresa").replace(/^.*\/empresa\//, "").replace(/\/.*$/, "");
  if (empresa && !SLUG.test(empresa)) return fallo(400, "La dirección de la ficha no es válida");
  const datos: Record<string, string> = {};
  for (const [campo, [min, max]] of Object.entries(CAMPOS)) {
    const valor = limpio(campo);
    if (valor.length < min || valor.length > max) return fallo(400, `Revisa el campo ${campo.replace("_", " de ")}`);
    if (valor) datos[campo] = valor;
  }
  if (datos.rubro && !rubroPorSlug.has(datos.rubro)) return fallo(400, "Elige un rubro de la lista");
  if (datos.comuna && !comunaPorSlug.has(datos.comuna)) return fallo(400, "Elige una comuna de la lista");
  if (tipo === "alta" && (!datos.rubro || !datos.comuna)) return fallo(400, "Para publicar falta el rubro o la comuna");
  if (dePrueba(url)) return fallo(503, "Esta es una dirección de prueba");
  if (!env.TURNSTILE_SECRET) return fallo(503, "El formulario todavía no está habilitado. Escríbenos por WhatsApp desde la página de contacto.");

  const token = limpio("cf-turnstile-response");
  if (!token || token.length > 2048) return fallo(400, "Completa la verificación contra robots");
  const verificacion = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
  });
  if (!(await verificacion.json<{ success?: boolean }>()).success) return fallo(400, "La verificación venció. Inténtalo de nuevo.");

  const { meta } = await env.DB.prepare("INSERT INTO reclamos_alta (tipo, empresa_slug, datos, creado_el) VALUES (?1, ?2, ?3, ?4)")
    .bind(tipo, empresa || null, JSON.stringify(datos), new Date().toISOString())
    .run();
  ctx.waitUntil(avisar(env, meta.last_row_id, tipo, empresa, datos));
  return json({ mensaje: "Recibido. Lo revisamos y te escribimos." }, 201);
}

async function apiResumen(url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  return conCache(`${url.origin}${url.pathname}?__v=${env.VERSION?.id ?? "local"}`, ctx, async () => {
    const [pais, regiones] = await env.DB.batch<Conteo>([conteosDeLugar(env.DB, "cl"), conteosDeRegiones(env.DB)]);
    const total = pais?.results.find((c) => c.rubro === "*");
    return publico(
      {
        empresas: total?.n ?? 0,
        completas: total?.completas ?? 0,
        rubros: (pais?.results ?? []).filter((c) => c.rubro !== "*").map((c) => ({ rubro: c.rubro, empresas: c.n })),
        regiones: (regiones?.results ?? []).map((c) => ({ region: regionPorId.get(Number(c.lugar.slice(1)))?.slug ?? c.lugar, empresas: c.n })),
      },
      3600,
    );
  });
}

/** Cuántos negocios de un rubro hay en cada comuna: lo pide el letrero cuando la portada no los trae. */
async function apiLetrero(url: URL, rubro: string, env: Env, ctx: ExecutionContext): Promise<Response> {
  return conCache(`${url.origin}${url.pathname}?__v=${env.VERSION?.id ?? "local"}`, ctx, async () => {
    const { results } = await conteosDeRubro(env.DB, rubro).all<Conteo>();
    const porComuna = results.flatMap((c) => {
      const comuna = comunaPorCut.get(c.lugar);
      return comuna ? [[comuna.slug, c.n] as const] : [];
    });
    return publico(Object.fromEntries(porComuna), 43200);
  });
}

export async function api(request: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  const lectura = request.method === "GET" || request.method === "HEAD";
  const envio = request.method === "POST";
  // La zona agrega la barra final con un 308 a toda ruta sin punto, /api/ incluida.
  const ruta = url.pathname.replace(/\/$/, "");
  try {
    const letrero = /^\/api\/letrero\/([a-z0-9-]+)\.json$/.exec(ruta)?.[1];
    if (letrero && rubroPorSlug.has(letrero))
      return lectura ? await apiLetrero(url, letrero, env, ctx) : fallo(405, "Método no permitido", { allow: "GET, HEAD" });
    switch (ruta) {
      case "/api/buscar":
        return lectura ? await apiBuscar(request, url, env, ctx) : fallo(405, "Método no permitido", { allow: "GET, HEAD" });
      case "/api/directorio/resumen.json":
        return lectura ? await apiResumen(url, env, ctx) : fallo(405, "Método no permitido", { allow: "GET, HEAD" });
      case "/api/clic":
        return envio ? await apiClic(request, url, env, ctx) : fallo(405, "Método no permitido", { allow: "POST" });
      case "/api/alta":
        return envio ? await apiAlta(request, url, env, ctx) : fallo(405, "Método no permitido", { allow: "POST" });
      default:
        return fallo(404, "No existe");
    }
  } catch (error) {
    console.error(JSON.stringify({ evento: "api_fallo", tipo: error instanceof Error ? error.name : "desconocido" }));
    return fallo(503, "No se pudo completar. Inténtalo en un rato.", { "retry-after": "120" });
  }
}
