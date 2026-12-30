# REFERENCIAS — Sitiazo, directorio de empresas y servicios de Chile

## Hechos
- Qué responde: qué negocios de un rubro hay en una comuna y cómo hablar con ellos (teléfono, WhatsApp, dirección, mapa).
- Datos: fichas públicas de negocios reales. Cada ficha dice de dónde salió y cuándo se leyó. Dato que falta, dato que no se muestra.
- No hay reseñas, notas, precios ni «el mejor». No se inventan. No se muestra un rubro ni una comuna con cero negocios.
- La venta de páginas web sigue viva como sección secundaria. Precios solo desde la configuración del sitio.
- Marca literal: **Sitiazo**.

## Registro y cliché descartado
Popular y directo, con humor en los objetos y nunca en los datos. Se descartan: páginas amarillas, mapa con chinchetas, rejilla de tarjetas blancas con sombra, estrellas de reseña, iconos por categoría, azul corporativo y titular centrado con dos botones.

## Idea
**El letrero de la micro.** En Chile, el parabrisas de la micro lleva planchas pintadas a mano: el destino en grande y las calles por donde pasa en chico. Uno las lee de lejos y sabe si le sirve. Un directorio responde lo mismo, así que cada búsqueda arma su letrero:
- **Plancha grande:** el rubro.
- **Segunda plancha:** la comuna.
- **Planchas chicas:** las comunas vecinas que también tienen, y son enlaces.
- **Número de recorrido:** cuántos negocios hay. El número es el dato.

Cada negocio tiene también su plancha, pintada con su nombre. Chile es un recorrido largo de Arica a Punta Arenas: las regiones son paraderos de una sola línea vertical.

## Piezas del catálogo (código leído)
| Pieza | Qué se toma | Cómo se adapta |
|---|---|---|
| `PIE-020-velamen` | La inclinación nace de la velocidad y tarda en asentarse cuando la mano para | Las planchas cuelgan de dos ganchos: al cambiar la búsqueda entran con impulso, se ladean y se frenan solas |
| `PIE-045-atlas-cortezas` | Cinco lomos que se reparten el ancho; el rótulo cambia al abrirse | El recorrido de regiones: el paradero elegido crece y muestra sus comunas, los demás se comprimen |
| `PAG-101-cordal-guia` | La página entera es un recorrido con estaciones y una línea continua | La línea de Arica a Punta Arenas ordena portada y regiones |

## Fichas DESIGN.md (`generico_final = false`)
| Ficha | Qué se toma |
|---|---|
| `transform-91939ad3` | Cartel de pocas tintas planas, sin sombra ni degradado de interfaz; el peso de la letra manda |
| `touchy-coffee-6da76890` | Superficies pintadas a mano, un color pleno distinto por tipo de página |
| `little-amps-ca522706` | Tinta cálida en vez de negro puro y un solo color fuerte para lo que se toca |

## Cada página, su pintura, su objeto y su herramienta
| Página | Pintura | Objeto | Herramienta |
|---|---|---|---|
| Portada | calipso | parabrisas con las planchas | elegir rubro y comuna arma el letrero |
| Rubro | amarillo micro | plancha lateral larga | comunas ordenadas por cantidad, con filtro al escribir |
| Rubro en comuna | naranjo | letrero completo y una plancha por negocio | filtrar: con WhatsApp, con web, con dirección |
| Región y comuna | crema con franja burdeos | paradero | recorrido de comunas; el número es la cantidad |
| Empresa | crema con franja del color del negocio | su plancha grande y el timbre rojo | llamar, WhatsApp, cómo llegar, copiar teléfono |
| Top | verde esmalte | números de recorrido | criterio a la vista: ficha completa y verificada |
| Publicar empresa | gris taller | tarros de esmalte y pincel | pinta tu letrero: se dibuja mientras escribes |
| Diseño web, planes, casos, blog | cartón | plancha a medio pintar | elegir plan |
| 404 | gris taller | micro «en tránsito» | volver a buscar |

Botón principal: **el timbre de la micro**, rojo, redondeado, con aro metálico plano; al pulsar se hunde. Botón secundario: plancha blanca con borde de tinta.

## Escena principal
| | |
|---|---|
| Disparador | cambiar rubro o comuna, tocar una plancha chica, pasar rápido el dedo por el parabrisas |
| Qué pasa | la plancha vieja sale hacia arriba, la nueva cae en sus ganchos, se ladea según su impulso y se asienta en menos de 1,2 s |
| 390 px | igual, con tres planchas y las vecinas en una línea |
| Movimiento reducido | cambia el texto, sin caída ni balanceo |
| Limpieza | un solo `requestAnimationFrame`, parado al asentarse, fuera de pantalla y con la pestaña oculta |
| Sin JavaScript | el servidor entrega el letrero armado y el formulario funciona con GET |

## Tipografía y color
- **Londrina Solid** (400 y 900): nace de los letreros pintados a mano de São Paulo, angosta y pareja, para planchas y titulares. **Chivo** variable (Omnibus-Type): para leer, teléfonos con cifras tabulares.
- Las planchas van en mayúsculas por diseño (CSS), nunca en el HTML.

| Nombre | Hex | Uso |
|---|---|---|
| Calipso | `#1FB5AE` | portada |
| Amarillo micro | `#F7B512` | rubro |
| Naranjo | `#F58A2B` | rubro en comuna |
| Crema liebre | `#F5EAD0` | región, comuna, empresa y lectura |
| Cartón | `#DDBE93` | diseño web y editorial |
| Verde esmalte | `#0F6B3C` | top, con texto claro |
| Gris taller | `#2B2A2E` | publicar y 404, con texto claro |
| Plancha | `#FFFBF0` | fondo de las planchas |
| Tinta | `#1A1512` | texto |
| Rojo timbre | `#C4201B` | acción principal, con texto claro |
| Azul esmalte | `#1D3F94` | letra de plancha y enlaces |
| Burdeos | `#7A1E2C` | franja y letra de plancha |

Amarillo micro no es fondo de portada a propósito: letrasparacopiar abre en amarillo.

## Contra la repetición
Sin conos ni señales oficiales (roadclosures), sin papel que se arranca (kolejki), sin objeto colgante único (terremoto24), sin nivel de líquido (carburant24) y sin cartulina con cuentas (letrasparacopiar). Sin arcos, etiquetas «01 ·», emojis, insignias de «gratis» ni pie infinito.

## Veredicto lado a lado
Comparado el 29 de diciembre de 2026 a 1440 y 390 px con los cinco sitios de referencia, en la vista previa.

- **Concepto: pasa.** Un solo objeto físico manda en la primera pantalla, igual que el bidón, el calendario o la pulsera
  de las referencias: el parabrisas de la micro, y las planchas colgadas son los controles, no un adorno.
- **Composición: pasa.** Color pleno por tipo de página, letra pintada a gran escala y la respuesta (rubro, comuna y
  cantidad) a la vista sin bajar. En 320, 390 y 412×749 px el timbre queda en la primera pantalla.
- **Movimiento: pasa.** Las planchas caen y se balancean al elegir. Con movimiento reducido quedan quietas y completas.
- **Más débil que las referencias:** el listado largo de un rubro repite la misma fila y depende del color de las planchas.

Es una revisión propia, no independiente. No se probó en Safari, Firefox, un teléfono real ni con lector de pantalla.
