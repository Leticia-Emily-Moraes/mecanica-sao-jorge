# F29 · QA (CRIVO, 2026-12-24)

Veredito: **não aprovar**. A F39 segue sem aprovação (FIN-08) e nenhum frame foi conferido visualmente.

## Limite desta rodada

Não havia ferramenta do Figma na sessão (nem no agente auxiliar consultado). Sem captura por frame: tudo o que depende do desenho está como não verificado. A conferência usou a especificação `F29-prototipo-financeiro.md`, a migration V2, `ux-ui-mapeamento.md` §7 e o código da F07a na branch `feat/f07-f07a-parcelas-em-aberto-com-status-calcu`. F22, F23, F31 e F32 não têm contrato no repositório.

## Achados

| ID | Severidade | Achado | Como reproduzir | Esperado | Obtido |
|---|---|---|---|---|---|
| F29-01 | Bloqueante | Feature iniciada sem a F39 aprovada | Abrir `docs/product/F39-redesenho-wireframes-navegacao-figma.md`, linha 41 | Aprovação registrada | "Pendente" |
| F29-02 | Alta | "Todas" não tem contrato na F07a | Ler `ParcelaController.listar` e `ParcelaService` na branch da F07a | Consulta que traga os quatro status | Sem `status`, só as em aberto; com `status`, um único. FP2 e "Ver todas as parcelas" (FP3) não são implementáveis, e PAGO só aparece em FP2 |
| F29-03 | Média | Foco anotado em 5 de 29 frames | Seção 4 da especificação | Foco visível em cada controle (FIN-05) | Camadas só em FP1, FR1, FL1, FM2, FD1, e ocultas. "Tentar novamente" (FP5, FL4, FD4) sem camada |
| F29-04 | Média (suspeita, não reproduzida) | A variável do filtro da F28 (`317:7125`) virou marca de retorno | No Present: FD1 → Abrir OS → sair pela barra inferior → abrir outra OS → voltar | Volta à lista de OS | Pela seção 5, pode voltar para FD1; o filtro também se perde |
| F29-05 | Baixa | Sem chave para o nome do botão voltar e para "mais/menos" | Seção 11 | Todo texto com chave (FIN-15) | Ausentes |
| F29-06 | Média | Regra de data não separa data de instante | `node --test docs/design/f29-crivo.test.mjs` | Vencimento `2026-11-10` exibido como 10/11/2026 | Com `new Date` em São Paulo: 09/11/2026. A seção 10 só fala em instantes UTC |
| F29-07 | Média | Diverge do `ux-ui-mapeamento.md` §7 | Comparar linhas 87 e 88 com as seções 6 e 11 | Filtro por vencimento, atalho para cliente/OS e data no pagamento | Ausentes ou não descritos (data é a D9) |
| F29-08 | Média | Paginação não desenhada | F07a devolve 20 itens por página | Como carregar a página seguinte | Nenhum frame nem texto |
| F29-09 | Baixa | Entradas inválidas sem mensagem | Seção 11 | Erro para data de filtro incompleta ou inexistente, descrição acima de 200 e valor acima do saldo | Ausentes (D1 e D8) |
| F29-10 | Média | Selo de status diferente entre F28 e F29 | Seção 7 | Mesmo selo (premissa 1) | F28 sem ícone |
| F29-11 | Média (a confirmar no Figma) | "Não encontrado" pode não ter "Tentar novamente" | Abrir FD5 | Tentar novamente e voltar (FIN-18) | O texto só orienta voltar |

Fora da F29, para o dono da F07a: `size` acima de 100 é reduzido a 100, mas o ADR-040 pede 400.

## Testes

`node --test docs/design/*.test.mjs`: 80 testes, 75 passaram, 0 falharam, 5 `todo` (3 anteriores, 2 desta rodada: F29-03 e F29-05).

Pirâmide: só há verificação de documento. Sem código de app na F29, não há unitário, integração nem ponta a ponta a rodar. Os testes não leem o Figma.

## Dados pessoais

A especificação usa nomes fictícios e não tem CPF, telefone ou e-mail (teste). Na F07a o item da lista traz do cliente só o nome e o log só ids (lido no código, não executado). Retenção segue em aberto (D3).
