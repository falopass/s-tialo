import { SITE } from "../config.ts";

/** Caché de borde por tipo de página. El navegador siempre vuelve a preguntar. */
export const CACHE_DIRECTORIO = "public, max-age=0, s-maxage=43200, stale-while-revalidate=86400";
export const CACHE_TEXTO = "public, max-age=0, s-maxage=43200, stale-while-revalidate=86400";

export const numero = (n: number) => n.toLocaleString("es-CL");
export const plural = (n: number, uno: string, varios: string) => `${numero(n)} ${n === 1 ? uno : varios}`;
export const negocios = (n: number) => plural(n, "negocio", "negocios");
export const capital = (t: string) => t.charAt(0).toLocaleUpperCase("es") + t.slice(1);

/** Corta sin partir palabras. */
export function cortar(texto: string, max: number): string {
  if (texto.length <= max) return texto;
  const hasta = texto.slice(0, max + 1);
  const espacio = hasta.lastIndexOf(" ");
  return hasta.slice(0, espacio > 0 ? espacio : max).replace(/[\s,;:.|(-]+$/, "");
}

const COLAS = [
  ": teléfonos, WhatsApp y direcciones | Sitiazo",
  ": teléfonos y direcciones | Sitiazo",
  ": teléfonos, WhatsApp y direcciones",
  ": contacto y dirección | Sitiazo",
  ": teléfonos y direcciones",
  " | Directorio Sitiazo",
  ": contacto | Sitiazo",
  " | Sitiazo",
  "",
];

/** Título de 50 a 60 caracteres cuando los datos lo permiten; nunca más de 60. */
export function titulo(base: string, colas: string[] = COLAS): string {
  const opciones = colas.map((cola) => base + cola);
  const justo = opciones.find((t) => t.length >= 50 && t.length <= 60);
  if (justo) return justo;
  const caben = opciones.filter((t) => t.length <= 60).sort((a, b) => b.length - a.length);
  return caben[0] ?? cortar(base, 60);
}

/**
 * Descripción de 135 a 155 caracteres. `datos` entran en su orden, cada uno si cabe. Con el espacio
 * que sobra se suma la combinación de `extras` que más se acerca a 155. Solo frases que la página cumple.
 */
export function descripcion(base: string, extras: string[] = [], datos: string[] = []): string {
  if (base.length > 155) return cortar(base, 155);
  const inicio = datos.reduce((t, dato) => (t.length + dato.length < 155 ? `${t} ${dato}` : t), base);
  let mejor = inicio;
  for (let mascara = 1; mascara < 1 << extras.length; mascara++) {
    const t = [inicio, ...extras.filter((_, i) => mascara & (1 << i))].join(" ");
    if (t.length <= 155 && t.length > mejor.length) mejor = t;
  }
  return mejor;
}

/** og:description de hasta 118 caracteres: las frases enteras que quepan o, si no cabe ninguna, un corte entre palabras. */
export function resumenOg(texto: string): string {
  if (texto.length <= 118) return texto;
  let junto = "";
  for (const frase of texto.split(/(?<=[.!?])\s+/)) {
    const con = junto ? `${junto} ${frase}` : frase;
    if (con.length > 118) break;
    junto = con;
  }
  return junto.length >= 40 ? junto : cortar(texto, 118);
}

export function telefonoLegible(t: string): string {
  const d = t.replace(/\D/g, "");
  if (d.length !== 11 || !d.startsWith("56")) return t;
  const n = d.slice(2);
  return n.startsWith("9") || n.startsWith("2")
    ? `+56 ${n.slice(0, 1)} ${n.slice(1, 5)} ${n.slice(5)}`
    : `+56 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5)}`;
}

/** Como se marca dentro de Chile, sin el +56. */
export const telefonoCorto = (t: string) => telefonoLegible(t).replace(/^\+56 /, "");

export const enlaceTelefono = (t: string) => `tel:${t.replace(/[^\d+]/g, "")}`;

export function enlaceWhatsApp(t: string): string {
  const d = t.replace(/\D/g, "");
  return `https://wa.me/${d.length === 9 && d.startsWith("9") ? `56${d}` : d}`;
}

/** Solo http y https: los datos vienen de fuera y no pueden traer otro esquema. */
export function urlSegura(valor: string | null): string | null {
  const v = valor?.trim();
  if (!v) return null;
  try {
    return new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`).href;
  } catch {
    return null;
  }
}

export const fechaLarga = (iso: string) => {
  const f = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(f.getTime()) ? iso : f.toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
};

/** Minúsculas y sin tildes, para que "peluqueria" encuentre "Peluquería". */
export const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");

/** JSON-LD dentro de <script>: "<" escapado para que ningún texto lo cierre. */
export const jsonSeguro = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** Número de página de `?p=`, entre 1 y 1000. */
export function paginaPedida(url: URL): number {
  const p = Number(url.searchParams.get("p") ?? 1);
  return Number.isInteger(p) && p >= 1 && p <= 1000 ? p : 1;
}

/** ItemList de lo que se ve en un listado. */
export const listaLd = (items: { nombre: string; ruta: string }[], desde = 0) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: desde + i + 1, name: x.nombre, url: new URL(x.ruta, SITE.url).href })),
});

/** BreadcrumbList desde la portada. */
export const migasLd = (items: { nombre: string; ruta: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ nombre: "Inicio", ruta: "/" }, ...items].map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.nombre, item: new URL(m.ruta, SITE.url).href })),
});
