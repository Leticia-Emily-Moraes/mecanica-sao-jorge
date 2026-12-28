-- Protecao contra envio repetido do recebimento (cabecalho Idempotency-Key).
-- status_resposta guarda o status da parcela devolvido no envio original, que depende do dia.
-- A restricao unica decide a corrida; os tres campos ficam nulos sem o cabecalho.
ALTER TABLE pagamentos
    ADD COLUMN chave_idempotencia VARCHAR(36) NULL,
    ADD COLUMN hash_conteudo VARCHAR(64) NULL,
    ADD COLUMN status_resposta VARCHAR(10) NULL,
    ADD CONSTRAINT uk_pagamentos_chave_idempotencia UNIQUE (chave_idempotencia);
