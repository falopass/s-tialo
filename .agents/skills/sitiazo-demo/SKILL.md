---
name: sitiazo-demo
description: Crear, rediseñar o corregir un demo de pyme en sitiazo.cl/demos/<slug>/, desde los datos reales del negocio hasta tenerlo publicado, en el catálogo, con su ficha en el directorio y su vista previa para WhatsApp. Úsala cuando Diego pida un demo nuevo, mejorar uno existente o arreglar cómo se ve en celular.
---

# Demos de pymes

Cada demo es una web de muestra para un negocio real, con sus datos, sus fotos y una identidad propia. Diego le manda el enlace al dueño por WhatsApp, que casi siempre lo abre en el celular.

Hay dos clases, con la misma dirección `/demos/<slug>/`:

| Clase | Dónde vive | Cómo se cambia |
|---|---|---|
| **Nueva** (`"nueva": true` en `data/demos.json`) | `src/pages/demos/<slug>/`, en este repo | Se edita y se publica por PR |
| **Anterior** (unas 700, hechas en Next.js) | Archivos ya compilados en R2 (`sitiazo-media`, `demos/<slug>/`) | Ver «Una demo anterior» |

## Cómo está armada una demo nueva

```
src/pages/demos/<slug>/index.astro     la página: secciones y textos
src/pages/demos/<slug>/_negocio.json   datos del negocio; de aquí salen la página, el catálogo y la ficha
src/pages/demos/<slug>/_estilos.css    paleta, letras, motivo y composición propios
src/pages/demos/<slug>/_fotos/         hero.webp y demás en WebP; compartir.jpg de 1200×630
src/pages/demos/<slug>/_letras/        las letras en woff2
```

Lo que empieza con `_` no se publica como página. Las fotos se importan (`import hero from "./_fotos/hero.webp"`) y se usan con `hero.src`, `hero.width` y `hero.height`.

Piezas comunes, sin diseño propio:
- `src/layouts/Demo.astro`: título, vista previa de WhatsApp y franja final («página de muestra» y enlace a la ficha). Para precargar una letra: `<link slot="cabeza" …>`.
- `src/components/demo/Mapa.astro`: mapa de Google que carga al acercarse.
- `src/components/demo/Flotante.astro`: botón fijo de WhatsApp, o de llamada si solo hay teléfono.

No hay Tailwind ni React: HTML, CSS y, si hace falta, un `<script>` en la misma página.

## Receta

`D=.agents/skills/sitiazo-demo/scripts/demo.mjs`, desde la raíz del repo. Solo usa Node, no compila.

1. **Rama** desde `origin/main`, en un worktree si la carpeta principal tiene trabajo sin guardar.
2. **Carpeta:** `node $D crear <slug>` copia la plantilla. La plantilla es solo estructura: su aspecto se reemplaza entero.
3. **Datos:** skill `sitiazo-datos`. Van a `_negocio.json`, solo confirmados; lo que falta queda en `null` y no se muestra.
   - `comuna` y `rubroDirectorio` son slugs de `data/comunas.json` y `data/rubros.json`. `rubro` es el texto visible.
   - `telefono` y `whatsapp` van como `+56912345678`. `creado` es el día en que se leyeron los datos; `fuente`, la dirección https de donde salieron.
4. **Fotos:** reales del negocio, de 1200 px y 250 KB como máximo. `compartir.jpg` es JPG porque WhatsApp no siempre muestra WebP.
5. **Diseño:** skill `frontend-base`, más el estándar de abajo.
6. **Catálogo:** `node $D catalogo <slug>` revisa la carpeta, busca si el negocio ya tiene ficha y la anota. Si faltan cosas, las lista todas.
7. **Vista previa:** push de la rama y skill `sitiazo-verificar`. Mirar las capturas a 390 y 1440 px antes de seguir.
8. **PR y publicar.** Todas las demos de un lote, en un solo PR. La fusión a `main` publica.
9. **Ficha:** apenas esté publicada, `node $D ficha <slug>` muestra qué va a escribir en D1 y `--enviar` lo guarda. Hasta entonces, el enlace de la demo a una ficha nueva da 404.
10. **En vivo:** abrir la demo y `/empresa/<ficha>/`, y purgar la caché de `sitiazo.cl`. Recién ahí se manda el enlace.

`node $D revisar` cruza carpetas y catálogo.

## El estándar: cada demo, un encargo propio (Diego)

- Estudia al menos 3 de las demos aprobadas: están en la lista de `AGENTS.md`. El piso es `tipico-de-la-claudia`.
- Nace de un brief escrito (`brief-template.md`): datos verificados, fotos elegidas a mano, dirección de arte propia y una animación distintiva.
- Nada de plantilla: dos demos seguidas no comparten composición ni animación. Si se parecen, se rehace una.
- **Al menos una animación propia, que se note en los primeros segundos sin bajar**, con motivo en el negocio. Solo `transform`, `opacity` y `clip-path`; respeta `prefers-reduced-motion`.
- El contenido se ve sin JavaScript: nada parte en `opacity: 0` esperando un script.
- Los briefs viven **fuera del repo**, que es público: `D:/Códigos/_tools/radar-pymes/briefs-demos/`.
- Logo: la marca sola en cabecera y pie; el completo, solo sobre unos 120 px. Recorta el margen muerto del PNG.
- Español neutro con tú, sin guion largo.

## Celular (390 × 844)

- Cero desborde horizontal.
- Botones de 44 a 52 px de alto. Un par de botones se apila o comparte fila sin estirarse.
- Pie de unos 340 px como máximo. La franja final ya deja 88 px libres para el botón flotante.
- Contraste de 4,5:1 en texto chico y 3:1 en títulos; velo detrás del texto sobre foto.

## Una demo anterior

- **Mejorarla o corregirle varias cosas:** se rehace como nueva con el mismo slug (`crear`, y sigue la receta). Desde que `catalogo` la marca `nueva`, el sitio sirve esta y deja de usar la de R2, que queda guardada. Para volver atrás basta quitar la marca y la carpeta.
- **Un dato suelto (teléfono, horario):** el texto está en `index.html` y puede repetirse en los archivos de `_next/` que carga esa página; si se cambia solo el HTML, la página lo vuelve a poner. Hay que bajar cada archivo que lo contenga, guardar el original, reemplazar en todos y subirlos a R2 con el mismo nombre y tipo.
- El código original está en la etiqueta `legado-next`, en `app/demos/<slug>/`: `git show legado-next:app/demos/<slug>/page.tsx`. Sirve de referencia de textos y composición; no se compila aquí.
- `rancho-itahue` es la web final de un cliente. No se toca sin pedido.
- El cambio de dato también va a la ficha: `/empresa/<ficha>/` sale de D1.

## Repertorio

Piso antes de entregar: `C:/Users/lenov/.agents/studio/canonical/frontend-references/corpus/piso.md`. Son rutas de la máquina de Diego.
