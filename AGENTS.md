# Sitiazo

Directorio de empresas y servicios de Chile (sitiazo.cl), con la venta de páginas web como sección secundaria.
Astro 7 SSR en Cloudflare Workers, datos en D1 (`sitiazo-directorio`) y sitio anterior en R2 (`sitiazo-media`).
La idea, los colores y las letras están en `REFERENCIAS.md`.

## Mapa

- `worker/index.ts`: redirecciones, sitio anterior (`legado.ts`), API (`api.ts`) y páginas (`web.ts`), en ese orden.
- `src/pages/`: páginas; `[a]/[b].astro` atiende `/<rubro>/<comuna>/` y `/<region>/<comuna>/`.
- `src/lib/`: `empresas.ts` (todas las consultas D1), `conteos.ts`, `lugares.ts`, `textos.ts`, `contacto.ts`,
  `plancha.ts` (cómo se rotula y se pinta un nombre, igual en servidor y navegador).
- `src/components/`: `Plancha`, `Parabrisas`, `Timbre`, `Franjas`, `Recorrido`, `Muro`, `Negocio`, `Cabecera`, `Pie`,
  `Migas`. `src/scripts/`: `colgar` (física), `letrero` (portada), `pinta`, `filtros`, `mas` («Ver las N…» en celular)
  y `corte.js` (primera pantalla).
- `src/styles/base.css`: la parte de arriba es el prototipo aprobado, copiado tal cual; lo propio va al final.
- `src/config.ts`: datos del estudio y precios. `src/contenido/`: casos, preguntas, rubros de venta y notas.
- `data/`: regiones, comunas, rubros, `demos.json` (catálogo) y `demos-con-ficha.json` (demo → ficha).
- `migrations/`: esquema de D1.

## Cosas que no se ven en el código

- La zona de `sitiazo.cl` agrega la barra final con un 308 a toda ruta sin punto, `/api/` incluida.
- Fuera de `sitiazo.cl` (vistas previas) no se escribe en D1: el clic responde 204 y el alta, 503.
- La Cache API no entiende `stale-while-revalidate`: `worker/web.ts` lo hace a mano.
- D1 admite 5 `SELECT` por `UNION`.

## En el PC de Diego

No correr `npm`, `pnpm`, `npx`, compilaciones, pruebas ni servidores locales. No lanzar compilaciones por la API
de Cloudflare.

## Publicar

`git push` de una rama compila en Workers Builds y deja una vista previa; `main` publica en producción.
El formulario de alta necesita el secreto `TURNSTILE_SECRET` en el Worker; la clave pública está en `src/config.ts`.

## No tocar

- Las direcciones publicadas: `/demos/<slug>/`, `/rancho-itahue/`, `/_next/`, `/sitio/`, `/images/`, `/dither/`
  salen de R2 y no se regeneran.
- El texto de las páginas que vienen del sitio anterior (planes, casos, blog, legales y demás).
- El repositorio es público: nada de secretos, datos personales, direcciones de revisión ni la base de negocios.

El código Next.js anterior está en la etiqueta `legado-next`.
