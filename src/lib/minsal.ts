/**
 * Lee el listado de farmacias del MINSAL. No usa D1. El MINSAL responde 403 a los centros de datos de fuera de la
 * región: el que sí puede leer deja la copia del día en R2 y los demás la toman de ahí.
 */
import { env, waitUntil } from "cloudflare:workers";
import { ahoraEnChile, cruza, frescura, ordenar, sumarDias, vigentes, type Farmacias, type Fila } from "./farmacias.ts";

const API = "https://midas.minsal.cl/farmacia_v2/WS/";
/** Tras un intento, este proceso no vuelve a leer hasta que pase esto. */
const PAUSA = 300_000;
/** Lo que espera una visita por la lectura nueva antes de recibir la copia vencida. */
const ESPERA = 5000;

async function bajar(archivo: string): Promise<Fila[]> {
  for (let intento = 0; ; intento++) {
    let rechazo = false;
    try {
      const r = await fetch(API + archivo, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
      rechazo = r.status === 403;
      if (!r.ok) throw new Error(`estado ${r.status}`);
      const datos: unknown = JSON.parse((await r.text()).replace(/^\uFEFF/, "").trim());
      if (!Array.isArray(datos)) throw new Error("sin lista");
      return datos as Fila[];
    } catch (error) {
      if (intento || rechazo) throw error;
    }
  }
}

/** Copias de este proceso, por clave de R2. */
const memoria = new Map<string, Farmacias>();
/** Cuándo se intentó leer por última vez: si falla, no se insiste en cada visita. */
let intentado = 0;

async function guardada(clave: string): Promise<Farmacias | undefined> {
  const mia = memoria.get(clave);
  if (mia && Date.now() - mia.leido < frescura(ahoraEnChile().hora)) return mia;
  const objeto = await env.MEDIA.get(clave).catch(() => null);
  const copia = objeto ? ((await objeto.json().catch(() => undefined)) as Farmacias | undefined) : undefined;
  if (copia) memoria.set(clave, copia);
  return copia ?? mia;
}

async function leer(claveDe: (dia: string) => string, dia: string, hora: string, copia?: Farmacias): Promise<Farmacias | undefined> {
  intentado = Date.now();
  try {
    const [turnos, locales] = await Promise.all([bajar("getLocalesTurnos.php"), bajar("getLocales.php").catch(() => [] as Fila[])]);
    const nuevas = ordenar(turnos, locales, dia);
    // Sin turnos de hoy el listado viene roto o es el de ayer: mejor lo que ya había.
    if (!nuevas.turno.length) throw new Error("sin turnos de hoy");
    if (!nuevas.horario.length && copia) nuevas.horario = copia.horario;
    // De madrugada siguen los turnos que partieron ayer.
    if (!nuevas.anoche.length && hora < "10:00") nuevas.anoche = copia?.anoche ?? (await guardada(claveDe(sumarDias(dia, -1))))?.turno.filter(cruza) ?? [];
    memoria.clear();
    memoria.set(claveDe(dia), nuevas);
    await env.MEDIA.put(claveDe(dia), JSON.stringify(nuevas), { httpMetadata: { contentType: "application/json" } });
    if (!copia) await env.MEDIA.delete(claveDe(sumarDias(dia, -3)));
    return nuevas;
  } catch (error) {
    console.warn(JSON.stringify({ evento: "minsal_fallo", motivo: error instanceof Error ? error.message : "desconocido" }));
    return undefined;
  }
}

/**
 * Las farmacias de hoy. Sin lectura de hoy, lo que sigue valiendo de la de ayer (`parcial`); sin ninguna, `null`.
 * `sitio` es el dominio de la visita: las vistas previas guardan aparte.
 */
export async function farmacias(sitio: string): Promise<Farmacias | null> {
  const { dia, hora } = ahoraEnChile();
  const claveDe = (d: string) => `datos/farmacias${sitio === "sitiazo.cl" ? "" : "-prueba"}/${d}.json`;
  const copia = await guardada(claveDe(dia));
  // La lista del MINSAL cambia durante el día: con la copia vencida se espera la lectura nueva, y si tarda o falla va la copia.
  if (copia) {
    if (Date.now() - copia.leido <= frescura(hora) || Date.now() - intentado <= PAUSA) return vigentes(copia, hora);
    const lectura = leer(claveDe, dia, hora, copia);
    waitUntil(lectura);
    const nueva = await Promise.race([lectura, new Promise<undefined>((listo) => setTimeout(listo, ESPERA))]);
    return vigentes(nueva ?? copia, hora);
  }
  const nueva = Date.now() - intentado > 60_000 ? await leer(claveDe, dia, hora) : undefined;
  if (nueva) return vigentes(nueva, hora);
  const ayer = await guardada(claveDe(sumarDias(dia, -1)));
  return ayer ? { ...ayer, dia, turno: [], anoche: hora < "10:00" ? ayer.turno.filter(cruza) : [], horario: [], parcial: true } : null;
}
