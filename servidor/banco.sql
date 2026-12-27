-- Tabelas do modo on-line (SQLite no computador, D1 na Cloudflare). Horas em milissegundos.
CREATE TABLE IF NOT EXISTS contas (id TEXT PRIMARY KEY, apelido TEXT NOT NULL, chave TEXT NOT NULL UNIQUE, codigo TEXT NOT NULL UNIQUE, camp TEXT NOT NULL DEFAULT '{}', criada INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, conta TEXT NOT NULL, criada INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessoes_conta ON sessoes (conta);
CREATE TABLE IF NOT EXISTS vilas (conta TEXT PRIMARY KEY, dados TEXT NOT NULL, marca TEXT NOT NULL, ninho INTEGER NOT NULL, escudo INTEGER NOT NULL DEFAULT 0, visto INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS vilas_ninho ON vilas (ninho, visto);
CREATE TABLE IF NOT EXISTS ataques (id TEXT PRIMARY KEY, de TEXT NOT NULL, alvo TEXT NOT NULL, op TEXT NOT NULL, ordens TEXT, est INTEGER, pct INTEGER, ouro INTEGER, estado TEXT NOT NULL, vingou INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS ataques_alvo ON ataques (alvo, t);
CREATE INDEX IF NOT EXISTS ataques_de ON ataques (de, t);
