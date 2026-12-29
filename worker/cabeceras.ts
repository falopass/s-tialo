/** CSP y cabeceras de las páginas nuevas. Las demos no las llevan: romperían sus mapas incrustados. */
export const SEGURIDAD = {
  "content-security-policy": "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; worker-src 'self' blob: https:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=31536000",
};

export const texto = (status: number, cuerpo: string, extra: Record<string, string> = {}) =>
  new Response(cuerpo, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...extra },
  });
