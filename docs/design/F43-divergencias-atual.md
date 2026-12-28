# F43 · Divergências atuais entre o F29 e o código (commit 3b39761)

ESQUADRO, 2026-12-27. Lista vigente. [F43-divergencias-f29.md](F43-divergencias-f29.md) e [F43-comparacao-f29.md](F43-comparacao-f29.md) ficam como histórico (commits `0cf1114` e `3f54c6e`); os códigos G, P, R, L, D e N são os deles, os códigos E são novos.

## Limites

- Comparação estática: código de `apps/mobile/src` contra frames e metadados do arquivo `FPdB8RymAnN81pbKfizdzE` (seção `356:7911`). Nenhuma captura nova do app: "sem pendência no código" não é conferência visual.
- Android, VoiceOver, teclado externo, fonte ampliada e largura de 360: não verificados.
- `get_design_context` não usado (a instrução exigida antes dele não está disponível nesta sessão).
- O F29 segue sem aprovação registrada no repositório.

Destino: **C** corrigir (ORLA) · **A** manter, falta o aceite · **D** dúvida: frame contra critério de aceitação ou contra o contrato. Nenhum A está aceito.

E3 e E4 foram corrigidos pela ORLA depois desta lista e conferidos em captura no commit `754bea5` (iPhone 17, iOS 26.5). A posição do aviso de E2 foi corrigida no mesmo commit. Lado a lado: [F43-comparacao-f29.md](F43-comparacao-f29.md).

## Frames

| Tela | Frames |
|---|---|
| Parcelas | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) [FP2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8136) [FP3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8351) [FP4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8512) [FP5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8667) [FP6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8833) |
| Registrar pagamento | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) [FR2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8327) [FR3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8350) [FR4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8395) [FR5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8441) [FR6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8492) [FR7](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=359-8970) [FR8](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9651) |
| Lançamentos | [FL1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) [FL2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8611) [FL3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8751) [FL4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8885) [FL5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9030) [FL6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9216) [FL7](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9585) |
| Novo lançamento | [FM1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) [FM2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9471) [FM3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) [FM4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9621) [FM5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9688) [FM6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9611) |
| Lançamento (detalhe) | [FD1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) [FD2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9825) [FD3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9881) [FD4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9926) [FD5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9984) |

## Comum

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| G1 | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | token | aba ativa `#EE8279` | branco com destaque (decisão da F47) | manter | A |
| G4 | [FP5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8667) | ícone | wi-fi cortado | `cloud-offline-outline` (Ionicons não tem o do frame) | manter | A |
| G5 | [FP4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8512) | estado | arco de carregamento | indicador nativo | manter | A |

Cores e tipografia vêm de `theme/tokens.ts`; as diferenças de token encontradas são as linhas com aspecto "token".

## Parcelas

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| P1 | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | estrutura | filtros "Em aberto" e "Pagas" | 5 filtros | decidir: critério 4 pede filtrar Atrasada | D |
| P3 | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | texto | selo em maiúsculas, "ATRASADO" | "Atrasada" | decidir; recomendo o critério 3 ("Atrasada") e ajustar o frame | D |
| P2 | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | texto | "4 parcelas em aberto" | "{n} parcelas" | manter | A |
| P6 | [FP3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8351) | estado | sem vazio por filtro | "Nenhuma parcela neste filtro" | manter (consequência de P1) | A |
| P9 | [FP6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-8833) | estrutura | aviso sem fechar | aviso com botão de fechar | manter | A |

Sem pendência no código: N1 (vazio e erro ocupam a área livre) e N2 (chips com `flexShrink: 0`).

| Estado | Frame | Situação no código |
|---|---|---|
| Carregando | FP4 | existe, com rótulo de carregamento |
| Vazio | FP3 | existe |
| Erro | FP5 | existe, com "Tentar novamente" |
| Sucesso | FP1, FP6 | existe |

## Registrar pagamento

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| R4 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | ícone, acessibilidade | forma escolhida só por preenchimento | preenchimento e `checkmark` | manter: critério 7 pede indicação além da cor | D |
| R5 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | estrutura | sem campo de data | "Data do pagamento" | manter: critério 5 pede a data | D |
| R7 | [FR8](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9651) | texto | "O valor não pode ser maior que o saldo da parcela (R$ 100,00)." | mensagem da API | decidir: critério 9 (mensagem do 422) | D |
| R2 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | estrutura, token | parcela em destaque, saldo em cinza | hierarquia invertida (`InfoCard`) | manter | A |
| R3 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | estrutura | 4 botões separados | um `SegmentedControl` | manter | A |
| R11 | [FR3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8350) | estado | carregando (FR3) e falha ao carregar a parcela (FR7) | não existem: sem parcela em memória, redireciona | manter; os frames exigem `GET /parcelas/{id}`, que a API não tem | A |
| R12 | [FR6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8492) | token | "Cancelar" desabilitado em cinza | desabilitado do componente base | manter | A |
| N4 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | token | rótulo escuro e em negrito | rótulo cinza, peso médio | manter | A |
| N7 | [FR6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8492) | token | campos brancos no envio | fundo `surface.skeleton` | manter | A |
| N8 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | token | campo com 48 | 46 (`size.field`) | manter | A |

Sem pendência no código: N3 (anel de foco no campo com erro), N5 (`flush`), N6 (erros com 12 e 12), R8 (faixa no topo).

| Estado | Frame | Situação no código |
|---|---|---|
| Carregando | FR3, FR6 | envio existe; carregar a parcela não (R11) |
| Vazio | FR2 | parcela quitada existe |
| Erro | FR4, FR5, FR7, FR8 | validação e falha de envio existem; falha ao carregar não (R11) |
| Sucesso | FP6 | volta para Parcelas com aviso |

## Lançamentos

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| E1 | [FL1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) | estrutura | sem filtro por tipo (FL1 a FL7) | chips "Todos", "Entrada", "Saída" abaixo de "Novo lançamento" | manter e desenhar nos frames: critério 12 | D |
| L11 | [FL5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9030) | texto | "A data final não pode ser antes da inicial." | "Data final não pode ser anterior à inicial" | manter: critério 14 | D |
| L6 | [FL1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) | estado | período preenchido | campos começam vazios | manter (lista sem período) | A |
| L8 | [FL2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8611) | texto | "Não há entradas nem saídas entre {início} e {fim}." | igual com período; sem período, "Ainda não há lançamentos." | manter | A |
| E2 | [FL6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9216) | estrutura | "Lançamento registrado." sem fechar | mesmo texto e posição, com botão de fechar | manter, como P9 | A |
| N9 | [FL1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) | token | cartão: título 14, respiro 12, raio 8 | título 15, respiro 14, raio 12 | manter (design system) | A |
| N10 | [FL2](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8611) | token | botão com 288 | até 320 | manter | A |

Sem pendência no código: L1 e L2 (lançamento manual e aviso), L9 (indicador centrado), N1.

| Estado | Frame | Situação no código |
|---|---|---|
| Carregando | FL3 | existe |
| Vazio | FL2 | existe; "Novo lançamento" de contorno e "Ajustar o período" cheio |
| Erro | FL4, FL5, FL7 | falha de conexão e erro de período existem |
| Sucesso | FL1, FL6 | existe |

## Novo lançamento

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| E3 | [FM5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9688) | estrutura | faixa de falha no topo, acima de "Tipo" | `InlineAlert` abaixo de "Data" (`components/financeiro/entry-form`) | mover para o primeiro item do formulário, como em R8; mover junto o aviso de tentativa já gravada | C |
| E4 | [FM1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) | estrutura | "Descrição" em uma linha, caixa de 48 (FM1, FM2, FM6) | `multiline`, caixa alta | remover `multiline` em `entry-form.tsx`; altura `size.field` | C |
| E5 | [FM6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9611) | texto | "A descrição pode ter no máximo 200 caracteres." | 255, igual à API | corrigir o frame para 255, ou mudar API e app para 200 | D |
| E6 | [FM3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) | token | seletor com borda cinza no erro | borda `color.border.error` | manter: reforça o erro | A |
| E7 | [FM3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) | acessibilidade | anotação `358:10186`: erro de campo anunciado como assertivo | `polite`, com anúncio por `useAnnounce` | manter: campo compartilhado e o anúncio já é pedido | A |
| E8 | [FM4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9621) | token | "Cancelar" desabilitado em cinza | desabilitado do componente base | manter, como R12 | A |
| E9 | [FM1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) | token | rótulo escuro; caixa de 48 | rótulo cinza; 46 | manter, como N4 e N8 | A |

Conferem: título, rótulos, exemplos, "Salvar lançamento", "Salvando…", "Cancelar", "Tentar novamente", os quatro erros de campo com triângulo, o texto da falha e "Saída" selecionada sem `checkmark`.

| Estado | Frame | Situação no código |
|---|---|---|
| Carregando | FM4 | envio com "Salvando…" e "Cancelar" desabilitado |
| Vazio | FM1 | formulário em branco |
| Erro | FM3, FM5, FM6 | existem; ver E3 e E5 |
| Sucesso | FL6 | volta para Lançamentos com aviso |

## Lançamento (detalhe)

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| D5 | [FD1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) | texto | "Abrir OS #0212" | "Abrir ordem de serviço {numero}" | manter: nome claro para o leitor de tela | A |
| D6 | [FD1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) | token | cartões sem sombra | `InfoCard` com sombra | manter | A |
| N11 | [FD1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9758) | token | 8 entre cartões | 12 (`gap="compact"`) | manter | A |
| D8 | [FD4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9926) | estrutura | "Tentar novamente" no centro, "Voltar" na base | os dois botões juntos | manter | A |
| D9 | [FD5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9984) | estrutura | "Tentar novamente" e "Voltar" | só "Voltar para a lista" | manter: 404 não se resolve repetindo | A |

Sem pendência no código: D1 e D3 (número da parcela), D2, D4, D7.

| Estado | Frame | Situação no código |
|---|---|---|
| Carregando | FD3 | existe |
| Vazio | FD5 | "não encontrado" existe |
| Erro | FD4 | existe |
| Sucesso | FD1, FD2 | existe |

## Estados do app sem frame (dúvida: desenhar ou aceitar)

| Tela | Estado |
|---|---|
| Parcelas, Lançamentos, Detalhe | falha ao atualizar mantendo os dados antigos |
| Registrar pagamento | conflito (409), pagamento já registrado, parcela não encontrada |
| Novo lançamento | tentativa já gravada ("Voltar para a lista"), "A data não pode ser futura.", diálogo de descarte |
| Lançamentos | vazio por tipo; vazio com período aberto em uma ponta |
