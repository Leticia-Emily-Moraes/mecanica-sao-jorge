-- F14 / ADR-049 e ADR-050: saldos anterior e posterior na movimentacao e checks mais estritos.
-- Aditiva (ADR-003): nao altera a V13, que ja esta aplicada.
-- Pre-condicao: movimentacoes_estoque vazia (as colunas novas sao NOT NULL e falham de
-- proposito com linhas antigas, sem saldo conhecido).
ALTER TABLE movimentacoes_estoque
    ADD COLUMN quantidade_anterior INT NOT NULL AFTER quantidade,
    ADD COLUMN quantidade_posterior INT NOT NULL AFTER quantidade_anterior,
    DROP CHECK ck_mov_tipo,
    DROP CHECK ck_mov_quantidade_conforme_tipo,
    ADD CONSTRAINT ck_mov_tipo_exato CHECK (CAST(tipo AS BINARY) IN ('ENTRADA', 'SAIDA', 'AJUSTE')),
    ADD CONSTRAINT ck_mov_quantidade_conforme_tipo_estrito CHECK (
        (tipo = 'ENTRADA' AND quantidade > 0) OR (tipo = 'SAIDA' AND quantidade < 0)
        OR (tipo = 'AJUSTE' AND quantidade <> 0)),
    ADD CONSTRAINT ck_mov_saldo_encadeado CHECK (quantidade_posterior = quantidade_anterior + quantidade),
    ADD CONSTRAINT ck_mov_saldos_nao_negativos CHECK (quantidade_anterior >= 0 AND quantidade_posterior >= 0);
