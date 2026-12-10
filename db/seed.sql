-- Categorias iniciais (o app não tem tela para criá-las).
-- Idempotente: só insere as que ainda não existem.
INSERT INTO categories (name)
SELECT name
FROM (VALUES ('Amigos'), ('Família'), ('Trabalho')) AS initial (name)
WHERE NOT EXISTS (
  SELECT 1 FROM categories WHERE categories.name = initial.name
);
