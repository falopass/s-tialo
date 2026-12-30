declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    MEDIA: R2Bucket;
    VERSION: WorkerVersionMetadata;
    /** Avisos del formulario de alta. */
    CORREO: SendEmail;
    /** Secreto del formulario de alta. Sin él, /api/alta responde 503. */
    TURNSTILE_SECRET?: string;
    /** Cupos por IP y por minuto. Opcionales: sin el binding no se limita. */
    LIMITE_BUSCAR?: RateLimit;
    LIMITE_CLIC?: RateLimit;
    LIMITE_ALTA?: RateLimit;
  }
}

interface Env extends Cloudflare.Env {}
