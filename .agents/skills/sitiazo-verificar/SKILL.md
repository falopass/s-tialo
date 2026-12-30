---
name: sitiazo-verificar
description: Comprobar cambios de sitiazo.cl sin compilar ni abrir navegadores en el PC. Workers Builds compila la rama y deja una vista previa; el navegador de Cloudflare toma capturas y mide desborde, botones y fotos rotas. Úsala para confirmar que algo compila, se ve bien en celular o quedó bien publicado, y para publicar o volver atrás.
---

# Comprobar y publicar

En el PC de Diego no se corre `npm`, `npx`, compilaciones, pruebas ni servidores. Todo se comprueba en la nube.

`S=.agents/skills/sitiazo-verificar/scripts`, desde la raíz del repo. Los scripts usan `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` del entorno, sin imprimirlos.

1. **Compila:** commit, push de la rama y `node $S/compila.mjs`. Espera la compilación del commit y entrega la vista previa. Si falla, da el enlace al registro.
2. **Se ve bien:** `MSYS_NO_PATHCONV=1 node $S/mira.mjs /demos/<slug>/ /planes/`. Guarda capturas de página completa a 390 y 1440 px en `tmp/mira/` e imprime las medidas. Con `--anchos 320,360,390,768,1366,1440` se revisan más tamaños y con `--base https://sitiazo.cl`, lo publicado.
3. **Mira las capturas.** Las medidas no ven una foto mal cortada ni un título feo.
4. **Lo que toca:** estado de las páginas cambiadas, una demo anterior, `/sitemap.xml` y una dirección inventada, que debe dar 404.

Qué no cubre:
- La compilación **no revisa tipos** (`astro build` los ignora). Si cambias un `.ts` delicado, revísalo leyendo.
- El contraste no se mide: calcúlalo con los colores de la hoja de estilos.
- Una captura no prueba movimiento, teclado, lectores de pantalla, Safari ni un celular real. Dilo como no comprobado.
- La vista previa no guarda en D1 ni envía correos: el formulario responde 503. Esa parte solo se prueba en producción.

La dirección de la vista previa no se escribe en el repo ni en el PR.

## Publicar

1. PR en español: qué cambia y qué no.
2. Anota la versión publicada del Worker antes de fusionar: es a la que se vuelve.
3. Fusionar a `main` publica. No se lanza la compilación de `main` por la API para probar una rama: la publica.
4. Cuando termine, purga la caché de `sitiazo.cl` y repite los pasos 2 y 4 con `--base https://sitiazo.cl`.
5. Más de 35 páginas en 10 segundos sobre `sitiazo.cl` bloquea al visitante: espacia los pedidos.

**Volver atrás:** en Cloudflare, Worker `sitiazo`, Implementaciones, elegir la versión anotada. Después se revierte el commit en `main`, o la siguiente publicación trae el error de vuelta.
