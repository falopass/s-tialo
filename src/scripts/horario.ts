/** Dice si cada farmacia está dentro de su horario ahora, con la hora de Chile continental. */
const reloj = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Santiago", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function marcar() {
  const hora = reloj.format(new Date());
  for (const fila of document.querySelectorAll<HTMLElement>("[data-abre]")) {
    const nota = fila.querySelector<HTMLElement>(".a-esta-hora");
    const { abre = "", cierra = "" } = fila.dataset;
    if (!nota) continue;
    const dentro = hora >= abre && hora <= cierra;
    nota.textContent = dentro ? "En horario ahora" : hora < abre ? `Parte a las ${abre}` : "Su horario ya terminó";
    nota.classList.toggle("dentro", dentro);
    nota.hidden = false;
  }
}

marcar();
setInterval(marcar, 60_000);
