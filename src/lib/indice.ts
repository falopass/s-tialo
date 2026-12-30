/** Índice de servicios y rubros 2027: cuentas ya hechas en data/indice-2027.json, sin lecturas de D1. */
import datos from "../../data/indice-2027.json";
import { regionPorId, rubroPorSlug } from "./lugares.ts";

/** Con menos registros que estos, un rubro no se muestra por separado. */
export const MINIMO = 30;

export const indice2027 = datos;
export const por100Mil = (n: number, poblacion: number) => (n / poblacion) * 100_000;

export const regionesIndice = datos.region.flatMap((r) => {
  const region = regionPorId.get(r.id);
  return region ? [{ ...r, region, tasa: por100Mil(r.total, r.poblacion) }] : [];
});

type Cuenta = { total: number; abierto: number; web: number; telefono: number; horario: number };
export const rubrosIndice = datos.rubros.flatMap((slug, i) => {
  const cuenta = (datos.rubro as Record<string, Cuenta>)[slug];
  const rubro = rubroPorSlug.get(slug);
  return cuenta && rubro && cuenta.total >= MINIMO ? [{ ...cuenta, rubro, i }] : [];
});

/** Regiones sin negocios en el directorio: su página da 404. Se vacía después de la carga del 8 de enero de 2027. */
export const SIN_PAGINA = new Set([2, 4, 11, 12]);

export const HOSPEDAJE = ["hoteles-y-hostales", "cabanas", "campings"].map((slug) => datos.rubros.indexOf(slug));
