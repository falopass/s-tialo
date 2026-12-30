/** Regiones, comunas y rubros. Salen de data/*.json para no gastar lecturas de D1. */
import datosComunas from "../../data/comunas.json";
import datosRegiones from "../../data/regiones.json";
import datosRubros from "../../data/rubros.json";

export interface Region {
  id: number;
  nombre: string;
  slug: string;
  /** "la Región del Maule": para armar frases sin errores de artículo. */
  frase: string;
  romano: string;
  orden: number;
}

export interface Comuna {
  cut: string;
  nombre: string;
  slug: string;
  region: number;
  vecinas: string[];
}

export interface Rubro {
  slug: string;
  nombre: string;
  singular: string;
  /** Tipo de schema.org de sus fichas. */
  schema: string;
  grupo: string;
}

const porNombre = (a: { nombre: string }, b: { nombre: string }) => a.nombre.localeCompare(b.nombre, "es");

export const regiones: Region[] = [...datosRegiones].sort((a, b) => a.orden - b.orden);
export const comunas: Comuna[] = [...datosComunas].sort(porNombre);
export const rubros: Rubro[] = datosRubros;

export const regionPorSlug = new Map(regiones.map((r) => [r.slug, r]));
export const regionPorId = new Map(regiones.map((r) => [r.id, r]));
export const comunaPorSlug = new Map(comunas.map((c) => [c.slug, c]));
export const comunaPorCut = new Map(comunas.map((c) => [c.cut, c]));
export const rubroPorSlug = new Map(rubros.map((r) => [r.slug, r]));

export const comunasDe = (region: number) => comunas.filter((c) => c.region === region);

export const rutaRegion = (r: Region) => `/${r.slug}/`;
export const rutaComuna = (c: Comuna) => `/${regionPorId.get(c.region)?.slug}/${c.slug}/`;
export const rutaRubro = (r: Rubro) => `/rubro/${r.slug}/`;
/** /rubro/<rubro>/<region>/: seis regiones comparten slug con una comuna, por eso no va en la raíz. */
export const rutaRubroRegion = (r: Rubro, region: Region) => `/rubro/${r.slug}/${region.slug}/`;
export const rutaRubroComuna = (r: Rubro, c: Comuna) => `/${r.slug}/${c.slug}/`;

export const GRUPOS: Record<string, string> = {
  salud: "Salud",
  deporte: "Deporte",
  belleza: "Belleza",
  comer: "Comida",
  viajar: "Turismo y hospedaje",
  auto: "Auto y transporte",
  casa: "Casa y construcción",
  comprar: "Comercio",
  oficina: "Oficina y servicios",
  aprender: "Educación",
};
