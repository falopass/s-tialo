/** Farmacias de turno y de 24 horas del Ministerio de Salud (MINSAL): cómo se limpia, ordena y muestra su listado. */
import conPagina from "../../data/farmacias-comunas.json";
import { comunaPorCut, comunaPorSlug, comunas, type Comuna } from "./lugares.ts";
import { normalizar } from "./textos.ts";

export const FUENTE_MINSAL = "https://seremienlinea.minsal.cl/asdigital/index.php?mfarmacias";

export interface Farmacia {
  id: string;
  nombre: string;
  direccion: string;
  /** Sector de la comuna, cuando el registro lo dice. */
  sector: string;
  cut: string;
  abre: string;
  cierra: string;
  telefono: string | null;
  punto: [number, number] | null;
}
export interface Farmacias {
  /** Día de Santiago al que corresponde todo, AAAA-MM-DD. */
  dia: string;
  leido: number;
  turno: Farmacia[];
  /** Turnos que partieron ayer y siguen esta madrugada. */
  anoche: Farmacia[];
  /** Farmacias de urgencia: abiertas las 24 horas, todos los días. */
  siempre: Farmacia[];
  /** El resto, con su horario de hoy. */
  horario: Farmacia[];
  /** Falta la lectura de hoy: solo va lo que sigue valiendo de la de ayer. */
  parcial?: boolean;
}

/** Comunas con página fija: las que aparecen en la nómina de turnos del MINSAL. */
export const comunasConFarmacias: Comuna[] = comunas.filter((c) => (conPagina as string[]).includes(c.cut));
export const rutaFarmacias = (c: Comuna) => `/farmacias-de-turno/${c.slug}/`;
export const tieneFarmacias = (c: Comuna) => comunasConFarmacias.includes(c);

const RELOJ = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});
/** Día y hora de Chile continental. */
export function ahoraEnChile(cuando = Date.now()) {
  const p = Object.fromEntries(RELOJ.formatToParts(cuando).map((x) => [x.type, x.value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
export const sumarDias = (dia: string, n: number) => new Date(Date.parse(`${dia}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** Cuánto vale una lectura del MINSAL, en ms: media hora, y 15 minutos desde las 20:00, cuando cambian los turnos. */
export const frescura = (hora: string) => (hora >= "20:00" ? 900_000 : 1_800_000);

/**
 * Caché de una página: 15 minutos, sin pasar del cambio de hora, que es cuando terminan los turnos (y el día).
 * Con una lectura vencida dura 5 y con una parcial, 1.
 */
export function cacheFarmacias({ leido, parcial }: Farmacias): string {
  if (parcial) return "public, max-age=0, s-maxage=60";
  const { hora } = ahoraEnChile();
  const tope = Date.now() - leido > frescura(hora) ? 300 : 900;
  return `public, max-age=0, s-maxage=${Math.max(60, Math.min(tope, (60 - Number(hora.slice(3))) * 60))}`;
}

export const es24 = (f: { abre: string; cierra: string }) => f.abre === "00:00" && (f.cierra === "23:59" || f.cierra === "00:00");
/** El turno termina al día siguiente. */
export const cruza = (f: { abre: string; cierra: string }) => !es24(f) && f.cierra <= f.abre;
/** Sin los turnos que ya terminaron a esta hora: el MINSAL también los saca de su lista durante el día. */
export const vigentes = (datos: Farmacias, hora: string): Farmacias => ({
  ...datos,
  turno: datos.turno.filter((f) => es24(f) || cruza(f) || hora < f.cierra),
  anoche: datos.anoche.filter((f) => hora < f.cierra),
});
export const horarioDe = (f: Farmacia) => (es24(f) ? "las 24 horas" : `de ${f.abre} a ${f.cierra}${cruza(f) ? " del día siguiente" : ""}`);

const ALIAS: Record<string, string> = {
  "la-calera": "calera", "puerto-natales": "natales", "san-francisco-de-mostazal": "mostazal",
  "alto-bio-bio": "alto-biobio", "puerto-saavedra": "saavedra", "til-til": "tiltil",
};
const aSlug = (t: string) => normalizar(t).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const CHICAS = new Set(["de", "del", "y", "e", "en", "a", "con", "entre", "local", "loc", "esquina", "esq"]);
const ARTICULOS = new Set(["la", "las", "los", "el"]);
/** El registro viene en mayúsculas: queda como se escribe un nombre. */
export function enTitulo(t: string): string {
  const limpio = t.replace(/[`´’]/g, "'").replace(/,(?=\S)/g, ", ").replace(/\s+/g, " ").trim();
  return limpio.split(" ").map((palabra, i, todas) => {
    const baja = palabra.toLocaleLowerCase("es");
    if (baja === "spa") return "SpA";
    if (i > 0 && CHICAS.has(baja.replace(/[.,]/g, ""))) return baja;
    if (ARTICULOS.has(baja) && /^(de|y|en|a)$/i.test(todas[i - 1] ?? "")) return baja;
    if (/^[IVX]{2,}$/.test(palabra) || (/^[A-ZÑ]{2,4}$/.test(palabra) && !/[AEIOU]/.test(palabra) && palabra !== "DR")) return palabra;
    return baja.replace(/(^|[-('/]|\b[od]')(\p{L})/gu, (_, antes: string, letra: string) => antes + letra.toLocaleUpperCase("es"));
  }).join(" ");
}

export function nombreFarmacia(crudo: string): string {
  const sin = crudo.replace(/^\s*URGENCIA\s*-\s*/i, "").replace(/\s+(L-?\d+|LOCAL\s+\S+|N[°º]?\s*\d+)\s*$/i, "").replace(/(cruz verde)\s+\d+$/i, "$1").trim();
  const propio = sin.replace(/^FARMACIAS?\s+/i, "");
  if (/f[aá]rma|pharma/i.test(propio)) return enTitulo(propio);
  return `Farmacia ${enTitulo(propio).replace(/^(Del?|La|Las|Los|El)\b/, (x) => (x === "Del" || x === "De" ? x.toLowerCase() : x))}`;
}

export const direccionLimpia = (cruda: string) =>
  enTitulo(cruda.replace(/\bN\s*[°º.]\s*(?=\d)/gi, " ").replace(/#\s*(?=\d)/g, " ").replace(/^\s*CALLE\s+/i, ""))
    .replace(/\bAvenida\b/g, "Av.").replace(/\bAv\b(?!\.)/g, "Av.").replace(/\s+([,)])/g, "$1").replace(/\s*[,.-]+\s*$/, "").replace(/\s+/g, " ").trim();

const AREAS = "2|32|33|34|35|41|42|43|44|45|51|52|53|55|57|58|61|63|64|65|67|68|71|72|73|75";
const NACIONAL = new RegExp(`^(9\\d{8}|(?:${AREAS})\\d+)$`);
/** Solo números completos: un teléfono a medias no se muestra. */
export function telefonoValido(crudo: string): string | null {
  const primero = crudo.split(/anexo|[/;]| - /i)[0] ?? "";
  let d = primero.replace(/\D/g, "");
  if (/^\s*\+?56/.test(primero) && d.length > 9) d = d.slice(2);
  d = d.replace(/^0+/, "");
  return d.length === 9 && NACIONAL.test(d) ? `+56${d}` : null;
}

export type Fila = Record<string, unknown>;
const texto = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
/** Botiquines, clínicas y otros del mismo registro que no atienden a público general. */
const NO_ES_FARMACIA = /veterinari|posta\b|hospital|cl[ií]nic|botiqu|cecosf|cesfam|cesam|consultorio|centro|vacunatorio|di[aá]lisis|policl|courier|capredena|fundaci|est[eé]i?tica|dental|estaci[oó]n m[eé]dica|tiempo de crecer|cerrada/i;

function limpiar(fila: Fila): (Farmacia & { fecha: string }) | null {
  const slug = aSlug(texto(fila.comuna_nombre));
  const comuna = comunaPorSlug.get(ALIAS[slug] ?? slug);
  const abre = texto(fila.funcionamiento_hora_apertura).slice(0, 5);
  const cierra = texto(fila.funcionamiento_hora_cierre).slice(0, 5).replace(/^24/, "00");
  const nombre = texto(fila.local_nombre).trim();
  const direccion = direccionLimpia(texto(fila.local_direccion));
  if (!comuna || !nombre || !direccion || !/^\d\d:\d\d$/.test(abre) || !/^\d\d:\d\d$/.test(cierra)) return null;

  const base = aSlug(comuna.nombre);
  const localidad = texto(fila.localidad_nombre).replace(/\b(urgencia|turnos?( diurno)?|localidad \d+|comuna)\b/gi, " ").replace(/\s*-\s*$/, "").trim();
  const resto = aSlug(localidad);
  const sector = !resto || resto === base || ALIAS[resto] === comuna.slug ? "" : resto.startsWith(`${base}-`) ? enTitulo(`${comuna.nombre} ${localidad.split(/\s+/).slice(comuna.nombre.split(" ").length).join(" ")}`) : enTitulo(localidad);

  const lat = Number(fila.local_lat);
  const lng = Number(fila.local_lng);
  const lugar = comunaPorCut.get(comuna.cut) as Comuna & { lat?: number; lon?: number };
  // Un punto a más de medio grado de su comuna está mal puesto.
  const cerca = Math.abs(lat - (lugar.lat ?? 0)) < 0.5 && Math.abs(lng - (lugar.lon ?? 0)) < 0.5;
  return {
    id: texto(fila.local_id), fecha: texto(fila.fecha), nombre: nombreFarmacia(nombre), direccion, sector, cut: comuna.cut, abre, cierra,
    telefono: telefonoValido(texto(fila.local_telefono)), punto: cerca ? [Number(lat.toFixed(5)), Number(lng.toFixed(5))] : null,
  };
}

/** Separa turnos de hoy, turnos que vienen de anoche y farmacias de urgencia. */
export function ordenar(turnos: Fila[], locales: Fila[], dia: string, leido = Date.now()): Farmacias {
  const ayer = sumarDias(dia, -1);
  const semestre = sumarDias(dia, -215);
  const salida: Farmacias = { dia, leido, turno: [], anoche: [], siempre: [], horario: [] };
  const vistas = new Set<string>();
  const poner = (lista: Farmacia[], { fecha: _, ...f }: Farmacia & { fecha: string }) => {
    const llave = `${f.cut}|${aSlug(f.direccion)}`;
    if (vistas.has(llave)) return;
    vistas.add(llave);
    lista.push(f);
  };
  const filas = turnos.flatMap((x) => limpiar(x) ?? []);
  for (const f of filas) if (f.fecha === dia) poner(salida.turno, f);
  // Las de urgencia llevan la fecha en que parte el semestre y horario de 00:00 a 23:59. Un turno de 24 horas de ayer no es una de ellas.
  for (const f of filas) if (es24(f) && f.fecha > semestre && f.fecha < dia && (f.fecha < ayer || /-0[17]-01$/.test(f.fecha))) poner(salida.siempre, f);
  for (const f of filas) if (f.fecha === ayer && cruza(f)) salida.anoche.push((({ fecha: _, ...x }) => x)(f));
  for (const x of locales) {
    const f = NO_ES_FARMACIA.test(texto(x.local_nombre)) ? null : limpiar(x);
    if (f) poner(salida.horario, f);
  }
  const orden = (a: Farmacia, b: Farmacia) => a.nombre.localeCompare(b.nombre, "es") || a.direccion.localeCompare(b.direccion, "es");
  for (const lista of [salida.turno, salida.anoche, salida.siempre, salida.horario]) lista.sort(orden);
  return salida;
}

export const deComuna = (lista: Farmacia[], c: Comuna) => lista.filter((f) => f.cut === c.cut);
export const mapaDe = (f: Farmacia) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${f.nombre}, ${f.direccion}, ${comunaPorCut.get(f.cut)?.nombre}, Chile`)}`;
export const donde = (f: Farmacia) => `${f.nombre}, en ${f.direccion}`;

/** Pharmacy de schema.org con el horario que rige hoy. */
export const farmaciaLd = (f: Farmacia, dia: string, fija = false) => ({
  "@type": "Pharmacy",
  name: f.nombre,
  address: { "@type": "PostalAddress", streetAddress: f.direccion, addressLocality: comunaPorCut.get(f.cut)?.nombre, addressCountry: "CL" },
  ...(f.telefono ? { telephone: f.telefono } : {}),
  ...(f.punto ? { geo: { "@type": "GeoCoordinates", latitude: f.punto[0], longitude: f.punto[1] } } : {}),
  openingHoursSpecification: { "@type": "OpeningHoursSpecification", opens: f.abre, closes: f.cierra, ...(fija ? {} : { validFrom: dia, validThrough: dia }) },
});
