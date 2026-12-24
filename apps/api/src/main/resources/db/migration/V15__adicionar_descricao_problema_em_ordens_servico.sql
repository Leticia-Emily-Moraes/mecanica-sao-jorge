-- F18: descricao do problema relatado na abertura da OS (matriz de reconciliacao do overview.md).
-- Aditiva (ADR-003). NULL porque as OS anteriores nao tem descricao; a obrigatoriedade e da API.
-- Texto livre, pode conter dado pessoal: retencao em docs/security/lgpd-registro-dados-pessoais.md.
ALTER TABLE ordens_servico
    ADD COLUMN descricao_problema TEXT NULL;
