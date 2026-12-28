-- Rodar UMA vez no banco que já existia antes dos termos e do login com o Google (27/12/2026), antes de publicar o servidor novo.
ALTER TABLE contas ADD COLUMN aceite INTEGER NOT NULL DEFAULT 0;
ALTER TABLE contas ADD COLUMN aceito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE contas ADD COLUMN faixa TEXT NOT NULL DEFAULT '';
ALTER TABLE contas ADD COLUMN google TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS contas_google ON contas (google);
CREATE TABLE IF NOT EXISTS denuncias (de TEXT NOT NULL, alvo TEXT NOT NULL, apelido TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (de, alvo));
