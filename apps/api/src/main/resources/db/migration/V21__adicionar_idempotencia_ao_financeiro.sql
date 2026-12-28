-- Protecao contra envio repetido do lancamento manual (cabecalho Idempotency-Key).
-- hash_conteudo: SHA-256 do que foi pedido, para recusar a mesma chave com outro conteudo.
-- A restricao unica decide a corrida; os dois campos ficam nulos sem o cabecalho.
ALTER TABLE financeiro
    ADD COLUMN chave_idempotencia VARCHAR(36) NULL,
    ADD COLUMN hash_conteudo VARCHAR(64) NULL,
    ADD CONSTRAINT uk_financeiro_chave_idempotencia UNIQUE (chave_idempotencia);
