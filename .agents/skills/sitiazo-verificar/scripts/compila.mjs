// Espera la compilación del commit actual en Workers Builds y dice la dirección de su vista previa.
// Uso: node .agents/skills/sitiazo-verificar/scripts/compila.mjs      (sale con 1 si falla o pasan 5 minutos)
import { esperar, sh, vistaPrevia } from "./nube.mjs";

const sha = sh("git", "rev-parse", "HEAD");
const repo = sh("gh", "repo", "view", "--json", "nameWithOwner", "-q", ".nameWithOwner");
for (let i = 0; ; i++) {
  const { check_runs: corridas } = JSON.parse(sh("gh", "api", `repos/${repo}/commits/${sha}/check-runs`));
  const corrida = corridas.find((c) => c.name.startsWith("Workers Builds"));
  if (corrida?.status === "completed") {
    console.log(`${sha.slice(0, 10)}: ${corrida.conclusion}`);
    if (corrida.conclusion === "success") console.log(await vistaPrevia());
    else console.log(`Registro: ${corrida.details_url}`);
    process.exit(corrida.conclusion === "success" ? 0 : 1);
  }
  if (i === 37) {
    console.log(`${sha.slice(0, 10)}: sin terminar tras 5 minutos`);
    process.exit(1);
  }
  await esperar(8000);
}
