-- F23: descricao do lancamento, exibida no detalhe. Aditiva (ADR-003). NULL porque o lancamento
-- gerado por pagamento nao preenche o campo. Tamanho do ADR-066; os CHECKs de la sao da F32.
ALTER TABLE financeiro
    ADD COLUMN descricao VARCHAR(255) NULL;
