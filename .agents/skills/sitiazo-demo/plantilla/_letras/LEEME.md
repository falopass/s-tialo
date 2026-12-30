Letras de esta demo en woff2. Hay 49 familias en la etiqueta `legado-next`:

    git ls-tree -r --name-only legado-next app/fonts/<familia>/
    git show legado-next:app/fonts/<familia>/<archivo>.woff2 > _letras/<archivo>.woff2

Se declaran en `_estilos.css` con `@font-face { src: url("./_letras/<archivo>.woff2") }`. Borra este archivo al terminar.
