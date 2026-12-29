-- Directorio de empresas. Regiones, comunas y rubros viven en data/*.json: así no gastan lecturas.
CREATE TABLE empresas (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  rubro TEXT NOT NULL,
  cut TEXT NOT NULL,
  region INTEGER NOT NULL,
  detalle TEXT,
  direccion TEXT,
  telefono TEXT,
  whatsapp TEXT,
  web TEXT,
  instagram TEXT,
  facebook TEXT,
  horario TEXT,
  lat REAL,
  lon REAL,
  tiene_demo INTEGER NOT NULL DEFAULT 0,
  demo_slug TEXT,
  fuente_tipo TEXT NOT NULL,
  fuente_url TEXT,
  fuente_id TEXT,
  verificado_el TEXT NOT NULL,
  completa INTEGER NOT NULL DEFAULT 0,
  tier INTEGER NOT NULL DEFAULT 0,
  featured_rank INTEGER,
  featured_until TEXT,
  estado TEXT NOT NULL DEFAULT 'activa'
);
CREATE INDEX empresas_rubro ON empresas (rubro, cut, completa DESC, nombre);
CREATE INDEX empresas_lugar ON empresas (cut, rubro);

-- Cantidades ya sumadas. lugar: 'cl', 'r7' (región) o el código de la comuna. rubro: '*' para todos.
CREATE TABLE conteos (
  rubro TEXT NOT NULL,
  lugar TEXT NOT NULL,
  n INTEGER NOT NULL,
  completas INTEGER NOT NULL,
  PRIMARY KEY (rubro, lugar)
) WITHOUT ROWID;
CREATE INDEX conteos_lugar ON conteos (lugar, rubro, n, completas);

-- rowid = empresas.id. texto: rubro, detalle y comuna. Lo llena la carga, sin disparadores.
CREATE VIRTUAL TABLE empresas_fts USING fts5(nombre, texto, tokenize = "unicode61 remove_diacritics 2", prefix = '2 3');

CREATE TABLE reclamos_alta (
  id INTEGER PRIMARY KEY,
  tipo TEXT NOT NULL,
  empresa_slug TEXT,
  datos TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  creado_el TEXT NOT NULL
);

CREATE TABLE metricas_diarias (
  dia TEXT NOT NULL,
  empresa_id INTEGER NOT NULL,
  tipo TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (dia, empresa_id, tipo)
) WITHOUT ROWID;
