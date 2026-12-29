import { rubroPorSlug } from "../src/lib/lugares.ts";

/** Las del `public/_redirects` del sitio anterior. */
const FIJAS: Record<string, string> = {
  "/casos/roma-crochet": "/casos/rancho-itahue/",
  "/casos/roma-crochet/": "/casos/rancho-itahue/",
  "/blog/caso-roma-crochet-amigurumis-curico": "/blog/",
  "/blog/caso-roma-crochet-amigurumis-curico/": "/blog/",
};

/** Dirección absoluta a la que hay que mandar con 301, o null. */
export function redireccion(url: URL): string | null {
  const { pathname } = url;
  let ruta = FIJAS[pathname];
  if (!ruta) {
    if (pathname.startsWith("/api/") || pathname.startsWith("/_next/")) return null;
    ruta = pathname;
    const ultimo = ruta.slice(ruta.lastIndexOf("/") + 1);
    if (ultimo && !ultimo.includes(".")) ruta += "/";
    const [, primero, resto] = ruta.split("/");
    if (primero && resto === "" && rubroPorSlug.has(primero)) ruta = `/rubro${ruta}`;
    if (ruta === pathname) return null;
  }
  // Absoluta: una ruta que empieza con "//" no puede sacar a nadie a otro dominio.
  return url.origin + ruta + url.search;
}
