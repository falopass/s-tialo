# Sitiazo

Directorio de empresas y servicios de Chile (sitiazo.cl), con la venta de páginas web como sección secundaria.
Astro 7 SSR en Cloudflare Workers, datos en D1 (`sitiazo-directorio`) y sitio anterior en R2 (`sitiazo-media`).
La idea, los colores y las letras están en `REFERENCIAS.md`.

## Mapa

- `worker/index.ts`: redirecciones, sitio anterior (`legado.ts`), API (`api.ts`) y páginas (`web.ts`), en ese orden.
  `aviso.ts` manda el correo de cada envío del formulario.
- `src/pages/`: páginas; `[a]/[b].astro` atiende `/<rubro>/<comuna>/` y `/<region>/<comuna>/`.
- `src/lib/`: `empresas.ts` (todas las consultas D1), `conteos.ts`, `lugares.ts`, `textos.ts`, `contacto.ts`,
  `plancha.ts` (cómo se rotula y se pinta un nombre, igual en servidor y navegador).
- `src/pages/farmacias-de-turno/`: turnos del día. `src/lib/minsal.ts` lee y guarda, `farmacias.ts` ordena; no usan D1.
- `src/pages/guias/`: guías 2027. Los metadatos van en `src/contenido/guias.ts` y la plantilla en `src/components/Guia.astro`;
  el índice usa `data/indice-2027.json` (cuentas ya hechas, nunca filas de negocios).
- `src/pages/demos/<slug>/`: demos nuevas, una carpeta cada una. Usan `src/layouts/Demo.astro` y `src/components/demo/`.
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
- Una demo sale de R2, salvo que en `data/demos.json` diga `"nueva": true`: esa sale de `src/pages/demos/`.
- El aviso va de `avisos@` a `contacto@sitiazo.cl` y Email Routing lo reenvía. Si falla, la fila de `reclamos_alta`
  queda `sin_aviso`.
- La Cache API no entiende `stale-while-revalidate`: `worker/web.ts` lo hace a mano.
- D1 admite 5 `SELECT` por `UNION`.
- El MINSAL responde 403 a los centros de datos de fuera de la región. La primera visita que lo alcanza deja la copia del
  día en R2 (`datos/farmacias/`, y `datos/farmacias-prueba/` en vistas previas); las demás la usan. Su lista cambia durante
  el día: la copia vale 30 minutos (15 desde las 20:00) y al mostrarla se quitan los turnos terminados.
- El HTML de las demos en R2 trae `hola@sitiazo.cl`, que no existe: `worker/legado.ts` lo cambia al servir. Next declara el
  largo en bytes de ese dato, así que todo reemplazo en ese HTML debe corregirlo.
- Astro borra el espacio cuando queda solo entre dos expresiones dentro de una rama condicional, o junto a un salto de
  línea: ahí se arma la frase entera en una plantilla de texto.

## Recetas

En `.agents/skills/`: `sitiazo-demo` (crear o rehacer una demo), `sitiazo-datos` (reunir datos y fotos de un negocio),
`sitiazo-sitio` (el resto del sitio) y `sitiazo-verificar` (comprobar y publicar).

## En el PC de Diego

No correr `npm`, `pnpm`, `npx`, compilaciones, pruebas ni servidores locales. No lanzar compilaciones por la API
de Cloudflare.

## Publicar

`git push` de una rama compila en Workers Builds y deja una vista previa; `main` publica en producción.
El formulario de alta necesita el secreto `TURNSTILE_SECRET` en el Worker; la clave pública está en `src/config.ts`.

## No tocar

- Las direcciones publicadas: las demos anteriores, `/rancho-itahue/`, `/_next/`, `/sitio/`, `/images/`, `/dither/`
  salen de R2 y no se regeneran.
- El texto de las páginas que vienen del sitio anterior (planes, casos, blog, legales y demás).
- El repositorio es público: nada de secretos, datos personales, direcciones de revisión ni la base de negocios.

El código Next.js anterior está en la etiqueta `legado-next`.

## Demos de referencia (los mejores, aprobados por el dueño)

Antes de construir o rediseñar una demo, **estudia al menos 3 de estas** en `https://sitiazo.cl/demos/<slug>/` y apunta a ese nivel:

`vivero-entre-raices` · `hospital-clinico-veterinario-la-granja-linares` · `ius-abogados-linares` · `my-fusion-gym` · `ultrasport19` · `cabanas-vista-hermosa` · `entre-lomas` · `a-toda-maquina-ventas-y-servicios` · `agrocesped-del-maule` · `distribuidora-mym-curico` · `distribuidora-renato-molina` · `clinica-prosaluddental` · `clinica-y-farmacia-veterinaria-angel-guardian` · `csf-especialidades-veterinarias-san-francisco` · `muebleria-infinity-muebles-talca` · `vasquez-muebles-linares-spa` · `taller-mecanico-servimac` · `peluqueria-fran-wartemberg` · `nailsyus` · `salon-de-belleza-gabriela-saavedra-talca` · `victoria-nail-school` · `restobar-los-leones` · `san-clemente-heladeria` · `delicias-caseras-fabiana`

Lo que los hace buenos: identidad propia (paleta + tipografía + motivo gráfico), hero con foto real del negocio, secciones con ritmo, datos reales verificados y buen comportamiento en celular. Un demo nuevo que no se vea a ese nivel no está listo.
