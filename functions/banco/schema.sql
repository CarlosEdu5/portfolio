-- Banco D1 da Cantus Faber ("cantusfaber-db").
-- Rodar UMA vez no banco (passo a passo no README).
--
-- ATENÇÃO: se você já criou uma tabela "contatos" nos testes, ela pode ter colunas diferentes.
-- Se ela só tem dados de teste, apague antes (descomente a linha abaixo):
-- DROP TABLE IF EXISTS contatos;

-- Mensagens que chegam pelo formulário do site.
CREATE TABLE IF NOT EXISTS contatos (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  idem             TEXT    NOT NULL UNIQUE,                 -- chave anti-duplicidade (clique duplo / reenvio)
  criado_em        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  nome             TEXT    NOT NULL CHECK (length(nome) BETWEEN 2 AND 100),
  email            TEXT    NOT NULL CHECK (length(email) BETWEEN 5 AND 254),
  telefone         TEXT,
  plano            TEXT    NOT NULL CHECK (plano IN ('Ainda não sei', 'Essencial', 'Completo', 'Manutenção')),
  mensagem         TEXT    NOT NULL CHECK (length(mensagem) BETWEEN 10 AND 2000),
  consentimento    INTEGER NOT NULL CHECK (consentimento = 1),  -- só grava quem marcou a caixinha
  consentimento_em TEXT    NOT NULL,                            -- prova: data e hora do aceite
  politica_versao  TEXT    NOT NULL,                            -- prova: versão da política que a pessoa aceitou
  status           TEXT    NOT NULL DEFAULT 'novo' CHECK (status IN ('novo', 'respondido', 'arquivado'))
);
CREATE INDEX IF NOT EXISTS idx_contatos_criado_em ON contatos (criado_em);

-- Contador de tentativas por pessoa (guarda só um código embaralhado, nunca o IP) para barrar spam.
CREATE TABLE IF NOT EXISTS limites (
  chave   TEXT    NOT NULL,
  janela  INTEGER NOT NULL,           -- hora em que a contagem vale
  n       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (chave, janela)
);
