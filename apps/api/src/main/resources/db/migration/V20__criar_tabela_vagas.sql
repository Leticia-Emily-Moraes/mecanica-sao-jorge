-- F48 (ADR-068): as 3 vagas fixas da garagem e a ocupacao atual. Migration aditiva (ADR-013).
-- LGPD: veiculo_id e ocupada_em sao dado pessoal por associacao; valem so ate a liberacao.
CREATE TABLE vagas (
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    numero      INT             NOT NULL,
    veiculo_id  BIGINT UNSIGNED NULL,
    ocupada_em  TIMESTAMP(6)    NULL,
    CONSTRAINT uk_vagas_numero UNIQUE (numero),
    CONSTRAINT uk_vagas_veiculo UNIQUE (veiculo_id),
    CONSTRAINT fk_vagas_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculos (id),
    CONSTRAINT ck_vagas_ocupacao CHECK ((veiculo_id IS NULL) = (ocupada_em IS NULL))
) ENGINE = InnoDB;

INSERT INTO vagas (id, numero) VALUES (1, 1), (2, 2), (3, 3);
