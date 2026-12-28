# F43 · Divergências atuais entre o F29 e o código

ESQUADRO, 2026-12-28. Lista vigente. Código em `62633ea` (telas sem mudança desde `754bea5`). Frames do arquivo `FPdB8RymAnN81pbKfizdzE` (seção `356:7911`) lidos e ajustados nesta data. [F43-divergencias-f29.md](F43-divergencias-f29.md) e [F43-comparacao-f29.md](F43-comparacao-f29.md) guardam o histórico; os códigos G, P, R, L, D e N são os deles, os códigos E são novos.

## O que falta fazer

1. ORLA: N12 (contraste do exemplo em campo com erro). É a única correção de código.
2. Pessoa responsável: aceitar ou recusar as linhas A, decidir os estados sem frame e registrar a aprovação do F29, que mudou em 2026-12-28.

Destino: **C** corrigir (ORLA) · **A** manter, falta o aceite · **F** resolvida no frame · **V** corrigida no código. Nenhum A está aceito e não há dúvida (D) aberta.

## Limites

- Comparação estática: código, frames e capturas já versionadas do app (commit `754bea5`, iPhone 17, iOS 26.5). Nenhuma captura nova do app nesta rodada.
- Android, VoiceOver, teclado externo, fonte ampliada e largura de 360: não verificados.
- `get_design_context` não usado.
- O F29 segue sem aprovação registrada no repositório.

## Decisão de contraste (N12)

O exemplo (placeholder) dentro de campo com erro usa o token `color/text/placeholderError`, `#66625E`, sobre `color/surface/errorTint`, `#F6E7E5` (5,0:1, passa em AA). Hoje o app usa `color.text.placeholder`, `#6E6A66` (4,46:1, reprova). Fora do campo com erro, `#6E6A66` continua. Os frames já usam o token; falta o aceite da pessoa responsável.

Como aplicar (ORLA):

    theme/tokens.ts                         primitivo flintDark '#66625E'; semântico color.text.placeholderError
    components/ui/text-field (styles)       visual.placeholderError: color.text.placeholderError
    components/ui/text-field/text-field.tsx placeholderTextColor={detailedError && hasError ? visual.placeholderError : visual.placeholder}
    theme/tokens.test.ts                    trocar it.failing por it e medir placeholderError

`select-field` (formulários de OS, fora do Financeiro) tem o mesmo defeito em `boxError`: recomendo o mesmo token.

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
| N12 | [FM3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) [FR5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8441) | token, contraste | exemplo em campo com erro: `color/text/placeholderError` `#66625E` | `color.text.placeholder` `#6E6A66` | usar `#66625E` (ver "Decisão de contraste") | C |
| N13 | [FM6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9611) [FR8](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9651) | token | valor digitado em campo com erro em `#66625E` | cor do texto principal | manter: mais contraste e o valor não se confunde com exemplo | A |

Cores e tipografia vêm de `theme/tokens.ts`; as diferenças de token encontradas são as linhas com aspecto "token".

## Parcelas

| # | Frame | Aspecto | F29 | App | Correção esperada | Destino |
|---|---|---|---|---|---|---|
| P1 | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | estrutura | 5 filtros: Em aberto, Atrasadas, Pendentes, Parciais, Pagas | igual | nenhuma (critério 4) | F |
| P3 | [FP1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=356-7932) | texto | selos "Pendente", "Parcial", "Paga", "Atrasada" | igual | nenhuma (critério 3) | F |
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
| R4 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | ícone, acessibilidade | forma escolhida com preenchimento e marca de seleção | igual | nenhuma (critério 7) | F |
| R5 | [FR1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=357-8286) | estrutura | campo "Data do pagamento" | igual | nenhuma (critério 5) | F |
| R7 | [FR8](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9651) | texto | "Valor do pagamento excede o saldo da parcela" | mensagem da API, igual | nenhuma (critério 9) | F |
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
| E1 | [FL1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-8435) | estrutura | chips "Todos", "Entrada", "Saída" abaixo de "Novo lançamento" (FL1 a FL7) | igual | nenhuma (critério 12) | F |
| L11 | [FL5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9030) | texto | "Data final não pode ser anterior à inicial" | igual | nenhuma (critério 14) | F |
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
| E3 | [FM5](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9688) | estrutura | faixa de falha no topo, acima de "Tipo" | igual desde `754bea5` | nenhuma | V |
| E4 | [FM1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) | estrutura | "Descrição" em uma linha | igual desde `754bea5` | nenhuma | V |
| E5 | [FM6](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=364-9611) | texto | "A descrição pode ter no máximo 255 caracteres." | igual (limite da API) | nenhuma | F |
| E6 | [FM3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) | token | seletor com borda cinza no erro | borda `color.border.error` | manter: reforça o erro | A |
| E7 | [FM3](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9536) | acessibilidade | anotação `358:10186`: erro de campo anunciado como assertivo | `polite`, com anúncio por `useAnnounce` | manter: campo compartilhado e o anúncio já é pedido | A |
| E8 | [FM4](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9621) | token | "Cancelar" desabilitado em cinza | desabilitado do componente base | manter, como R12 | A |
| E9 | [FM1](https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=358-9406) | token | rótulo escuro; caixa de 48 | rótulo cinza; 46 | manter, como N4 e N8 | A |

Conferem: título, rótulos, exemplos, "Salvar lançamento", "Salvando…", "Cancelar", "Tentar novamente", os quatro erros de campo com triângulo, o texto da falha e "Saída" selecionada sem `checkmark`.

| Estado | Frame | Situação no código |
|---|---|---|
| Carregando | FM4 | envio com "Salvando…" e "Cancelar" desabilitado |
| Vazio | FM1 | formulário em branco |
| Erro | FM3, FM5, FM6 | existem; ver N12 |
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

## Estados do app sem frame (desenhar ou aceitar: decisão da pessoa responsável)

| Tela | Estado |
|---|---|
| Parcelas, Lançamentos, Detalhe | falha ao atualizar mantendo os dados antigos |
| Registrar pagamento | conflito (409), pagamento já registrado, parcela não encontrada |
| Novo lançamento | tentativa já gravada ("Voltar para a lista"), "A data não pode ser futura.", diálogo de descarte |
| Lançamentos | vazio por tipo; vazio com período aberto em uma ponta |
