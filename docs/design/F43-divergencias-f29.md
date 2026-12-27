# F43 · Divergências entre o F29 e as telas de Financeiro

Autoria: ESQUADRO, 2026-12-26. Código comparado: commit `0cf1114`. A lista não saiu vazia.

## Evidências e limites

- Figma `FPdB8RymAnN81pbKfizdzE`, seção `356:7911`: estrutura e medidas por `get_metadata`; cores e fontes por `get_variable_defs`. Frames em `f43-capturas/`.
- App: capturas do QA em `F43-capturas-qa/` (iOS) para FP1, FP3, FP4, FP5, FL1 a FL4, FD1, FR5 e FR8. FP2, FP6, FR1 a FR4, FR6, FR7, FL5 a FL7 e FD2 a FD5 foram comparados **só pelo código**: falta a conferência visual.
- Android, fonte ampliada e VoiceOver: não verificados.
- O F29 **não está aprovado no repositório** (`F29-prototipo-financeiro.md`: "AGUARDANDO APROVAÇÃO"). O pedido o trata como aprovado; o registro (ADR-007) cabe a quem aprova.

Destino: **C** corrigir (ORLA) · **A** manter e registrar o aceite (quem decide) · **B** bloqueado por contrato. Nenhum item **A** está aceito ainda.

Caminhos abaixo relativos a `apps/mobile/src/`.

## Comum

| # | Tipo | F29 | App | Destino |
|---|---|---|---|---|
| G1 | token | aba ativa `#EE8279` | branco com destaque (decisão da F47) | A |
| G2 | token | cores e fontes dos frames | iguais às de `theme/tokens.ts`, salvo G1 | sem divergência |
| G3 | ícone, estrutura, estado (FP5, FL4, FD4) | erro centrado: círculo com "sem wi-fi", título, texto, botão cheio | `components/financeiro/section-error`: cartão com borda no topo, sem ícone, botão de contorno | C: `StateIllustration` + `Button` primário, sem componente novo |
| G4 | ícone | wi-fi cortado | `ErrorState` usa `cloud-offline-outline`; Ionicons não tem wi-fi cortado | A: usar `cloud-offline-outline` também em G3 |
| G5 | estado | carregando com arco | indicador nativo do iOS | A: diferença de plataforma |

## Parcelas

| # | Frame | Tipo | F29 | App | Destino |
|---|---|---|---|---|---|
| P1 | FP1 | estrutura | 2 filtros: Em aberto, Pagas | 5 filtros em rolagem; "Pagas" fora da tela | A (V2: critério 4) |
| P2 | FP1, FP2 | texto | "4 parcelas em aberto", "1 parcela paga" | "{n} parcelas" | A (V20) |
| P3 | FP1 | texto | selo em maiúsculas, "ATRASADO" | "Atrasada", "Pendente", "Parcial" | A (V5: revisão pede "Atrasada") |
| P4 | Início | texto | termo único | `i18n/payments-strings.ts:19` diz "Atrasado" | C: "Atrasada" |
| P5 | FP3 | token, estado | "Ver parcelas pagas" é botão cheio | contorno (`parcels-section.tsx`, `actionVariant="secondary"`) | C: primário |
| P6 | — | estado | não há vazio de filtro | "Nenhuma parcela neste filtro", ícone de busca | A (consequência de P1) |
| P7 | FP6 | estrutura | aviso **abaixo** dos filtros | acima (`screens/finance/finance-screen.tsx`) | C |
| P8 | FP6 | token | fundo branco, contorno verde | tom padrão `success` (faixa verde) | C: `tone="successOutline"` |
| P9 | FP6 | estrutura | aviso sem fechar | com botão de fechar | A |

## Registrar pagamento

| # | Frame | Tipo | F29 | App | Destino |
|---|---|---|---|---|---|
| R1 | FR1, FR5 | texto | valor com "R$"; exemplo "R$ 0,00" | número puro, sem exemplo | C: `placeholder` "R$ 0,00" e prefixo "R$" |
| R2 | FR1 a FR8 | estrutura, token | "Parcela 2 de 3 · Atrasada" em destaque, saldo em cinza | invertido (`InfoCard`) | A (V23) |
| R3 | FR1 | estrutura | 4 botões separados | `SegmentedControl`, um quadro só | A (V22) |
| R4 | FR1 | ícone | escolha só por preenchimento | igual | C: ícone `checkmark` na opção marcada (revisão, C7). Passa a divergir do F29: registrar |
| R5 | FR1 | estrutura | sem campo de data | "Data do pagamento" | A (V1: critério 5) |
| R6 | FR5 | ícone | erro da forma com triângulo | só texto | C (`payment-method-selector`) |
| R7 | FR8 | texto | "O valor não pode ser maior que o saldo da parcela (R$ 100,00)." | mensagem da API | A (V9: critério 9) |
| R8 | FR4 | estrutura | faixa de erro no **topo** | acima do botão (`payment-form.tsx:189`) | C |
| R9 | FR2 | texto, estrutura | contexto "OS #0212 · Cecília Barros / Parcela 1 de 3 · R$ 100,00 · Paga" | sem contexto (`payment-form.tsx:92-99`) | C: chave nova `fin.pagamento.resumoQuitada` |
| R10 | FR2 | estrutura, token | "Voltar para parcelas" de contorno, na base | cheio, logo abaixo do aviso | C: `variant="secondary"` no `footer` |
| R11 | FR3, FR7 | estado | carregando e falha ao carregar a parcela | não existem: sem a parcela em memória, redireciona | A (V11) ou B: `GET /parcelas/{id}` |
| R12 | FR6 | token | "Cancelar" desabilitado em cinza | desabilitado do componente base | A (V17) |

## Lançamentos

| # | Frame | Tipo | F29 | App | Destino |
|---|---|---|---|---|---|
| L1 | FL1 a FL7 | estrutura | "Novo lançamento" (cheio; contorno no FL2) | não existe | B: `POST /api/v1/financeiro` |
| L2 | FL6 | estado | "Lançamento registrado." | não existe | B: idem |
| L3 | FL1 | texto | título "Pagamento da OS #0205" | "Sem descrição" | C: com `descricao` nula e `ordemServicoId`, mostrar "Pagamento da OS #{numero}" (revisão, C13) |
| L4 | FL1 | texto | "Origem: pagamento da OS" | "Origem: pagamento da OS #0001" | C, junto com L3 |
| L5 | FL1 | estrutura | 12 entre campos e "Aplicar período" | cerca de 26 (estimado na captura) | C |
| L6 | FL1 | estado | campos com o período preenchido | começam vazios | A |
| L7 | FL2 | token | "Ajustar o período" cheio | contorno (`entries-section.tsx:84`) | C: primário |
| L8 | FL2 | texto | "Não há entradas nem saídas entre … e …." | igual com período; sem período, "Ainda não há lançamentos." | A |
| L9 | FL3 | estrutura | indicador centrado na área livre | logo abaixo do filtro | A |
| L10 | FL5, FL7 | estrutura | uma linha de erro sob os dois campos | erro sob o campo, em meia largura | C (`period-filter`) |
| L11 | FL5 | texto | "A data final não pode ser antes da inicial." | "Data final não pode ser anterior à inicial" | A (V8: critério 14) |

## Lançamento (detalhe)

| # | Frame | Tipo | F29 | App | Destino |
|---|---|---|---|---|---|
| D1 | FD1 | texto | descrição "Pagamento da parcela 1 de 3 da OS #0212" | "Sem descrição" | C: "Pagamento da OS #{numero}"; parcela é B |
| D2 | FD1 | estrutura | cartão "Pagamento": "R$ 100,00 em 10/11/2026" | ausente | C: com `pagamentoId`, usar `valor` e `data` do lançamento (ver contrato) |
| D3 | FD1 | estrutura | cartão "Parcela": "1 de 3" | ausente | B |
| D4 | FD1 | texto | "OS #0212" | "#0001" | C |
| D5 | FD1 | texto | botão "Abrir OS #0212" | "Abrir ordem de serviço 0001" | A (V21) |
| D6 | FD1 | token | cartões sem sombra | `InfoCard` com sombra | A |
| D7 | FD2 | estrutura | cartão "Origem: Manual" | ausente | C: chave nova `fin.detalhe.origemManual` |
| D8 | FD4 | estrutura | "Tentar novamente" centrado; "Voltar" na base | os dois na base (`ErrorState`) | A |
| D9 | FD5 | estrutura, token | "Tentar novamente" cheio e "Voltar" de contorno | só "Voltar", cheio (`NotFoundState`: 404 não se repete) | A |

FD3: texto igual; visual não conferido.

## Novo lançamento

FM1 a FM6 inteiros ausentes (tela retirada em `98b94bc`). B: depende do `POST`. Ao restaurar, comparar os seis frames.

## Contrato (lido em `apps/api`, commit `0cf1114`)

- `FinanceiroController`: só `GET` (lista e `/{id}`). Sem `POST`.
- A lista é paginada (`page`, `size`) e não aceita `tipo`. Filtrar no app daria resultado incompleto (C12): **bloqueio para o back-end**, parâmetro `tipo` em `GET /api/v1/financeiro`.
- `FinanceiroService.registrarEntrada` grava sem `descricao` e copia `valor` e `data` do pagamento: por isso D2 não precisa de contrato novo.
- Falta em `GET /financeiro/{id}`: `parcela { numero, total }` (D1, D3).

Sem dado pessoal novo: os itens usam número da OS, parcela, valor e data já tratados pela tela.

## Respostas de desenho à revisão

- C3: P4. A leitura no VoiceOver precisa de aparelho.
- C7: R4, só na forma de pagamento (não nas abas). A 360, quatro opções com ícone ficam justas (estimativa): permitir duas linhas.
- C12: bloqueado; quando houver `tipo`, filtros "Todos", "Entradas", "Saídas" (V3).
- C13: L3, D1, D2; parcela bloqueada.
- C17: L1; no vazio, "Novo lançamento" de contorno e "Ajustar o período" cheio (FL2).
- C23: `components/ui/button` usa `minHeight`, não altura fixa. Falta conferir com fonte grande no aparelho.
