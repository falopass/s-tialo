// Piezas comunes: llamadas a Cloudflare y a GitHub. Nunca imprime llaves.
import { execFileSync } from "node:child_process";

const { CLOUDFLARE_API_TOKEN: llave, CLOUDFLARE_ACCOUNT_ID: cuenta } = process.env;

export const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));
export const sh = (orden, ...args) => execFileSync(orden, args, { encoding: "utf8" }).trim();
export function arg(nombre, defecto) {
  const i = process.argv.indexOf(nombre);
  return i > -1 ? process.argv[i + 1] : defecto;
}

export async function cf(ruta, cuerpo) {
  if (!llave || !cuenta) throw new Error("Faltan CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID en el entorno");
  for (let intento = 0; ; intento++) {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${cuenta}/${ruta}`, {
      method: cuerpo ? "POST" : "GET",
      headers: { authorization: `Bearer ${llave}`, "content-type": "application/json" },
      body: cuerpo && JSON.stringify(cuerpo),
    });
    // El navegador de Cloudflare limita los pedidos seguidos.
    if (r.status === 429 && intento < 6) {
      await esperar(6000);
      continue;
    }
    const datos = await r.json();
    if (!datos.success) throw new Error(`Cloudflare ${r.status}: ${JSON.stringify(datos.errors).slice(0, 300)}`);
    return datos.result;
  }
}

/** Dirección de la vista previa de la rama actual. No se escribe en el repo ni en un PR. */
export async function vistaPrevia() {
  const rama = sh("git", "rev-parse", "--abbrev-ref", "HEAD");
  const alias = rama.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const { items } = await cf("workers/scripts/sitiazo/versions?per_page=20");
  const version = items.find((v) => v.annotations?.["workers/alias"] === alias);
  if (!version) throw new Error(`Todavía no hay vista previa de la rama ${rama}`);
  const { subdomain } = await cf("workers/subdomain");
  return `https://${version.id.slice(0, 8)}-sitiazo.${subdomain}.workers.dev`;
}
