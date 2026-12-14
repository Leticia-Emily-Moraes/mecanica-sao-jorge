-- F11 / ADR-048: nome de servico unico entre ativos e inativos, sem caixa, acento e espaco nas pontas.
-- Aditiva (ADR-003). Igualdade pela collation utf8mb4_0900_ai_ci da V9 (ADR-042, NO PAD). As pontas
-- sao aparadas aqui e barradas pelo CHECK dali em diante (ADR-042 regra 4; a V9 da main nao tem o CHECK).
-- Falha com 1062 se houver nome equivalente repetido: rodar a pre-checagem do ADR-048 antes.
UPDATE servicos SET nome = TRIM(nome) WHERE CHAR_LENGTH(nome) <> CHAR_LENGTH(TRIM(nome));
ALTER TABLE servicos
    ADD CONSTRAINT ck_servicos_nome_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome))),
    ADD CONSTRAINT uk_servicos_nome UNIQUE (nome);
