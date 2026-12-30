/* «También hay en»: la comuna que no cabe entera con su cantidad se salta y queda la siguiente que quepa. */
for (const lista of document.querySelectorAll<HTMLElement>(".pasa ul")) {
  const ajusta = () => {
    for (const li of lista.children as HTMLCollectionOf<HTMLElement>) {
      li.hidden = false;
      li.hidden = li.offsetWidth > lista.clientWidth;
    }
  };
  // Cambia al girar el teléfono, al elegir otro rubro y cuando llega la letra.
  new ResizeObserver(ajusta).observe(lista);
  new MutationObserver(ajusta).observe(lista, { childList: true });
  void document.fonts.ready.then(ajusta);
}

// Sin importaciones, TypeScript lo tomaría por un guion global.
export {};
