-- Up Migration

-- "if not exists": bancos criados antes das migrations (pelo antigo
-- db/schema.sql) já têm estas tabelas e só passam a registrar a migration.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS categories (
  id uuid NOT NULL UNIQUE DEFAULT uuid_generate_v4(),
  name varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS contacts (
  id uuid NOT NULL UNIQUE DEFAULT uuid_generate_v4(),
  name varchar NOT NULL,
  email varchar UNIQUE,
  phone varchar,
  category_id uuid,
  FOREIGN KEY (category_id) REFERENCES categories (id)
);

-- Down Migration

DROP TABLE IF EXISTS contacts;
DROP TABLE IF EXISTS categories;
