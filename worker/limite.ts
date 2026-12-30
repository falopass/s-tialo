/** true si esta IP ya gastó su cupo del minuto. La IP solo arma la llave: no se guarda ni se registra. */
export async function excedido(limite: RateLimit | undefined, request: Request): Promise<boolean> {
  if (!limite) return false;
  // Si el contador falla, se atiende: es preferible a dejar el sitio sin búsqueda ni formulario.
  const cupo = await limite.limit({ key: request.headers.get("cf-connecting-ip") ?? "" }).catch(() => ({ success: true }));
  return !cupo.success;
}
