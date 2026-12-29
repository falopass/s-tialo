declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    MEDIA: R2Bucket;
    VERSION: WorkerVersionMetadata;
    /** Secreto del formulario de alta. Sin él, /api/alta responde 503. */
    TURNSTILE_SECRET?: string;
  }
}

interface Env extends Cloudflare.Env {}
