/* «Ver las N…»: solo con JavaScript la lista parte recortada; sin él se ve entera. */
for (const boton of document.querySelectorAll<HTMLButtonElement>("[data-mas]")) {
  const lista = boton.previousElementSibling;
  if (!lista) continue;
  lista.classList.add("corto");
  boton.hidden = false;
  boton.addEventListener("click", () => {
    lista.classList.remove("corto");
    boton.hidden = true;
    // El botón desaparece: el foco pasa a la primera parada que apareció.
    lista.querySelector<HTMLElement>(`li:nth-child(${boton.dataset.mas}) a`)?.focus();
  });
}

// Sin importaciones, TypeScript lo tomaría por un guion global.
export {};
