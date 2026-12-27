-- F31: indice do filtro por periodo e da ordenacao por data na listagem do financeiro.
CREATE INDEX idx_financeiro_data ON financeiro (data_movimento);
