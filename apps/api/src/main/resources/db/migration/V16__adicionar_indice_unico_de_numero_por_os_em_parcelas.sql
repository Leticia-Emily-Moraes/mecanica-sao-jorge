-- F21: a V2 ja tem numero, total_parcelas, valor_previsto e data_vencimento; faltava impedir
-- duas parcelas com o mesmo numero na mesma OS (segunda barreira, alem do lock da OS).
ALTER TABLE parcelas
    ADD CONSTRAINT uk_parcelas_ordem_numero UNIQUE (ordem_id, numero);
