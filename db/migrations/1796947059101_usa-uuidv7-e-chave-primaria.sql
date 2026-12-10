-- Up Migration

-- uuidv7() é nativa desde o PostgreSQL 18 (sem extensão): os ids começam com o
-- instante de criação, então saem em ordem e o índice fica mais compacto. Os ids
-- já gravados (v4) continuam válidos.
-- O id passa de UNIQUE para PRIMARY KEY. A FK de contacts depende do UNIQUE de
-- categories, por isso é removida antes e recriada no fim.
ALTER TABLE contacts DROP CONSTRAINT contacts_category_id_fkey;

ALTER TABLE categories
  DROP CONSTRAINT categories_id_key,
  ADD PRIMARY KEY (id),
  ALTER COLUMN id SET DEFAULT uuidv7();

ALTER TABLE contacts
  DROP CONSTRAINT contacts_id_key,
  ADD PRIMARY KEY (id),
  ALTER COLUMN id SET DEFAULT uuidv7();

ALTER TABLE contacts
  ADD CONSTRAINT contacts_category_id_fkey
  FOREIGN KEY (category_id) REFERENCES categories (id);

DROP EXTENSION IF EXISTS "uuid-ossp";

-- Down Migration

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

ALTER TABLE contacts DROP CONSTRAINT contacts_category_id_fkey;

ALTER TABLE contacts
  DROP CONSTRAINT contacts_pkey,
  ADD CONSTRAINT contacts_id_key UNIQUE (id),
  ALTER COLUMN id SET DEFAULT uuid_generate_v4();

ALTER TABLE categories
  DROP CONSTRAINT categories_pkey,
  ADD CONSTRAINT categories_id_key UNIQUE (id),
  ALTER COLUMN id SET DEFAULT uuid_generate_v4();

ALTER TABLE contacts
  ADD CONSTRAINT contacts_category_id_fkey
  FOREIGN KEY (category_id) REFERENCES categories (id);
