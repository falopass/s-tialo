/* Filtros del listado: ocultan las filas de esta página que no cumplen. */
const filtros = document.querySelector<HTMLElement>(".filtros");
if (filtros) {
  const filas = [...document.querySelectorAll<HTMLElement>(".negocio")];
  const cuenta = filtros.querySelector<HTMLElement>("[data-cuenta]");
  filtros.hidden = false;
  filtros.addEventListener("change", () => {
    const pide = [...filtros.querySelectorAll<HTMLInputElement>(":checked")].map((i) => i.value);
    let n = 0;
    for (const x of filas) {
      x.hidden = !pide.every((p) => x.dataset.tiene?.split(" ").includes(p));
      n += Number(!x.hidden);
    }
    if (cuenta) cuenta.textContent = n ? `${n} de ${filas.length}` : "Ninguno cumple todo. Quita un filtro.";
  });
}

// Sin importaciones, TypeScript lo tomaría por un guion global.
export {};
