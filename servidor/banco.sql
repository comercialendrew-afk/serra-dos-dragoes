-- Tabelas do modo on-line (SQLite no computador, D1 na Cloudflare). Horas em milissegundos.
-- padrinho: quem convidou; convpago: quando o convite virou prêmio; dia: último dia em que abriu o jogo (para contar quem volta)
CREATE TABLE IF NOT EXISTS contas (id TEXT PRIMARY KEY, apelido TEXT NOT NULL, chave TEXT NOT NULL UNIQUE, codigo TEXT NOT NULL UNIQUE, camp TEXT NOT NULL DEFAULT '{}', criada INTEGER NOT NULL, padrinho TEXT, convpago INTEGER NOT NULL DEFAULT 0, dia INTEGER NOT NULL DEFAULT 0, aceite INTEGER NOT NULL DEFAULT 0, aceito INTEGER NOT NULL DEFAULT 0, faixa TEXT NOT NULL DEFAULT '', google TEXT);
-- aceite: versão dos termos aceita; aceito: quando; faixa: 'adulto' ou 'jovem' (13 a 17, com autorização declarada); google: resumo do número da conta Google, sem nome nem e-mail
CREATE UNIQUE INDEX IF NOT EXISTS contas_google ON contas (google);
CREATE INDEX IF NOT EXISTS contas_padrinho ON contas (padrinho, convpago);
CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, conta TEXT NOT NULL, criada INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessoes_conta ON sessoes (conta);
CREATE TABLE IF NOT EXISTS vilas (conta TEXT PRIMARY KEY, dados TEXT NOT NULL, marca TEXT NOT NULL, ninho INTEGER NOT NULL, escudo INTEGER NOT NULL DEFAULT 0, visto INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS vilas_ninho ON vilas (ninho, visto);
-- meio e passo: a conferência em andamento, quando ela é feita em pedaços (plano gratuito); chegou: hora em que as ordens chegaram
-- amigo = 1: batalha amistosa, sem prêmio, sem pontos e sem escudo
CREATE TABLE IF NOT EXISTS ataques (id TEXT PRIMARY KEY, de TEXT NOT NULL, alvo TEXT NOT NULL, op TEXT NOT NULL, ordens TEXT, est INTEGER, pct INTEGER, ouro INTEGER, pts INTEGER NOT NULL DEFAULT 0, amigo INTEGER NOT NULL DEFAULT 0, estado TEXT NOT NULL, vingou INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL, meio TEXT, passo INTEGER NOT NULL DEFAULT 0, chegou INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS ataques_alvo ON ataques (alvo, t);
CREATE INDEX IF NOT EXISTS ataques_de ON ataques (de, t);
CREATE TABLE IF NOT EXISTS pontos (semana INTEGER NOT NULL, conta TEXT NOT NULL, pts INTEGER NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (semana, conta));
CREATE INDEX IF NOT EXISTS pontos_ordem ON pontos (semana, pts DESC, t);
-- estado: 'pede', 'sim' ou 'nao' (recusado: quem pediu não consegue insistir)
CREATE TABLE IF NOT EXISTS amigos (de TEXT NOT NULL, para TEXT NOT NULL, estado TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (de, para));
CREATE INDEX IF NOT EXISTS amigos_para ON amigos (para, estado);
-- prêmios esperando o dono abrir o jogo; valem horas do Tesouro de quem recebe
CREATE TABLE IF NOT EXISTS denuncias (de TEXT NOT NULL, alvo TEXT NOT NULL, apelido TEXT NOT NULL, t INTEGER NOT NULL, PRIMARY KEY (de, alvo));
CREATE TABLE IF NOT EXISTS premios (id TEXT PRIMARY KEY, conta TEXT NOT NULL, horas REAL NOT NULL, motivo TEXT NOT NULL, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS premios_conta ON premios (conta);
-- cópia do progresso da campanha, para quem troca de aparelho. Só o dono da conta lê. v: conta as gravações, para um aparelho não apagar o trabalho do outro
CREATE TABLE IF NOT EXISTS salvos (conta TEXT PRIMARY KEY, dados TEXT NOT NULL, v INTEGER NOT NULL, t INTEGER NOT NULL);
-- só somas por dia, sem dizer quem
CREATE TABLE IF NOT EXISTS medida (dia INTEGER NOT NULL, nome TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (dia, nome));
