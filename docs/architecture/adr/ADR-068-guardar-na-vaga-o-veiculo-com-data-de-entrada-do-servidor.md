---
status: aceito
date: 2026-12-25
decision-makers: [pessoa dona do produto (D1 e D3, no card F48)]
consulted: []
informed: [REGENTE, CRIVO, VIGIA]
---

# Guardar na vaga o veículo, liberado à mão, com data de entrada definida pelo servidor

Histórico de status:

* 2026-12-25: registrado (F48, ESPRESSO) a partir das decisões D1, D2 e D3 do card.

Vínculos: F48. Usa sem mudar: ADR-013 (migration aditiva) e ADR-039 (instante em UTC).

## Contexto e problema

A atendente precisa saber qual carro está em cada uma das 3 vagas e desde quando. A que a vaga se liga, e de onde vem a data de entrada?

## Fatores de decisão

* Um carro pode ocupar vaga sem OS aberta.
* A garagem é física: a entrega da OS não garante que o carro saiu.
* A data não pode depender do relógio do aparelho nem de digitação.

## Opções consideradas

* A. Vaga guarda o veículo; liberação manual; data do servidor.
* B. Vaga guarda a OS e libera na entrega.
* C. Data de entrada informada pelo cliente da API.

## Resultado da decisão

Opção escolhida: "A".

* D1: `vagas.veiculo_id` aponta o veículo, único entre as vagas; não há vínculo com a OS.
* D2: 3 vagas fixas criadas na migration, sem cadastro.
* D3: `vagas.ocupada_em` vem do `Clock` do servidor. Campo de data no corpo é ignorado. Repetir a ocupação com o mesmo veículo mantém o valor.
* Só a ocupação atual é guardada: liberar apaga veículo e data.

## Consequências

* Bom, porque funciona sem OS e a regra cabe em uma tabela.
* Ruim, porque esquecer de liberar deixa a vaga ocupada até a correção à mão.
* Ruim, porque não há histórico nem correção da data: o registro tardio marca o horário do registro, não o da chegada.
* A concorrência é resolvida por bloqueio da linha da vaga (`SELECT ... FOR UPDATE`) e pelo índice `uk_vagas_veiculo`.

## Prós e contras das opções

* B: liberaria sozinha, mas exclui carro sem OS e amarra a garagem ao fluxo de status.
* C: permitiria corrigir a data, mas aceita valor não confiável. Fora do escopo.
