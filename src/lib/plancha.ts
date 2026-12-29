/** Cómo se rotula y se pinta una plancha. Lo usan el servidor y el navegador: el nombre sale igual en los dos. */

/** Un nombre largo se parte en dos líneas parejas. */
export function parte(nombre: string): string[] {
  const w = nombre.split(" ");
  if (nombre.length < 14 || w.length < 2) return [nombre];
  let mejor = [nombre];
  let largo = 99;
  for (let i = 1; i < w.length; i++) {
    const l = [w.slice(0, i).join(" "), w.slice(i).join(" ")] as const;
    const previa = w[i - 1] ?? "";
    // Ninguna línea termina en «y», «de», «la»…, y en empate la primera queda más larga.
    const m = Math.max(l[0].length, l[1].length) + (previa.length < 4 && previa === previa.toLowerCase() ? 6 : 0);
    if (m <= largo) {
      largo = m;
      mejor = [...l];
    }
  }
  return mejor;
}

/** Valor de `--n`: letras de la línea más larga. */
export const letras = (lineas: string[]) => Math.max(3, ...lineas.map((l) => l.length));

export const TINTAS = ["", "t-rojo", "t-amarillo", "t-azul", "t-burdeos", "t-verde"] as const;

/** La tinta de un negocio sale de su slug: es la misma en el listado, en su ficha y en los relacionados. */
export function tinta(slug: string): string {
  let h = 7;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 65521;
  return TINTAS[h % 6] ?? "";
}

/** Tarros de «Pinta tu letrero»: clase, los dos colores del tarro y su nombre. */
export const TARROS = [
  ["", "#fffbf0", "#1d3f94", "Crema y azul"],
  ["t-rojo", "#c4201b", "#fffbf0", "Rojo y crema"],
  ["t-amarillo", "#f7b512", "#1a1512", "Amarillo y negro"],
  ["t-azul", "#1d3f94", "#f7b512", "Azul y amarillo"],
  ["t-verde", "#0f6b3c", "#fffbf0", "Verde y crema"],
] as const;
