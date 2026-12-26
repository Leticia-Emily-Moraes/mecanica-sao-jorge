-- F22 (ADR-064): data do recebimento, valor e data do lancamento e um lancamento por pagamento.
-- Sem default de data: o CURRENT_DATE do banco segue o fuso da sessao, nao o da oficina.
ALTER TABLE pagamentos
    ADD COLUMN data_pagamento DATE NOT NULL,
    ADD CONSTRAINT ck_pagamento_valor_positivo CHECK (valor > 0);

ALTER TABLE financeiro
    ADD COLUMN valor DECIMAL(10, 2) NOT NULL,
    ADD COLUMN data_movimento DATE NOT NULL,
    ADD CONSTRAINT ck_financeiro_valor_positivo CHECK (valor > 0),
    ADD CONSTRAINT uk_financeiro_pagamento UNIQUE (pagamento_id);
