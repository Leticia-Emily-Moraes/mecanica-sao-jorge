-- F14 / ADR-049 e ADR-050: criacao de peca e ENTRADA de estoque inicial.
-- Aditiva (ADR-003). Reaproveita uq_pecas_codigo (V2) e a collation ai_ci (V10).
-- Pre-condicao: movimentacoes_estoque vazia (usuario_id e quantidade NOT NULL falham de
-- proposito com linhas antigas). Antes de aplicar em banco persistente, conferir no ADR-050
-- (regra 2) as tres consultas de pre-checagem.
UPDATE pecas SET codigo = TRIM(codigo) WHERE CHAR_LENGTH(codigo) <> CHAR_LENGTH(TRIM(codigo));
UPDATE pecas SET nome = TRIM(nome) WHERE CHAR_LENGTH(nome) <> CHAR_LENGTH(TRIM(nome));
ALTER TABLE pecas
    ADD CONSTRAINT ck_pecas_codigo_preenchido CHECK (CHAR_LENGTH(TRIM(codigo)) > 0),
    ADD CONSTRAINT ck_pecas_codigo_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(codigo) = CHAR_LENGTH(TRIM(codigo))),
    ADD CONSTRAINT ck_pecas_nome_sem_espaco_nas_pontas CHECK (CHAR_LENGTH(nome) = CHAR_LENGTH(TRIM(nome))),
    ADD CONSTRAINT ck_pecas_custo_nao_negativo CHECK (custo >= 0),
    ADD CONSTRAINT ck_pecas_preco_venda_nao_negativo CHECK (preco_venda >= 0),
    ADD CONSTRAINT ck_pecas_estoque_minimo_nao_negativo CHECK (estoque_minimo >= 0),
    ADD CONSTRAINT ck_pecas_quantidade_nao_negativa CHECK (quantidade_estoque >= 0);
ALTER TABLE movimentacoes_estoque
    ADD COLUMN quantidade INT NOT NULL AFTER tipo,
    ADD COLUMN data_movimento TIMESTAMP NOT NULL AFTER quantidade,
    ADD COLUMN usuario_id BIGINT UNSIGNED NOT NULL AFTER ordem_id,
    MODIFY COLUMN motivo VARCHAR(255) NOT NULL,
    ADD CONSTRAINT fk_mov_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    ADD CONSTRAINT ck_mov_motivo_preenchido CHECK (CHAR_LENGTH(TRIM(motivo)) > 0),
    ADD CONSTRAINT ck_mov_quantidade_conforme_tipo CHECK (
        (tipo = 'ENTRADA' AND quantidade > 0) OR (tipo = 'SAIDA' AND quantidade < 0) OR tipo = 'AJUSTE'),
    ADD INDEX idx_mov_peca_data (peca_id, data_movimento, id);
