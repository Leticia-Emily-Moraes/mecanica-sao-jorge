# F27 — Protótipo de alta fidelidade de Catálogo e Estoque (Figma)

- Autor: ESQUADRO (etapa 1 de 3 da rota: ESQUADRO → ORLA → CRIVO)
- Data: 2026-11-24 (entrega); **2026-11-26 (ajustes da revisão humana, seção 0)**
- Feature: F27, Sprint 03, P1, critérios US-PROTO-CAT-01 a 15
- Estado: **aprovado com ressalvas pela pessoa em 2026-11-24** (informação do briefing da revisão; o registro formal está em `docs/design/figma.md`, seção "F27 · Registro de aprovação"). Os ajustes pedidos estão tratados na seção 0; os que dependem da pessoa estão marcados. A F27 é o gate do ADR-007: a F36 (front) só começa com este registro feito (ver `figma.md`).
- Não avalio critérios nem escrevo cenários de teste: isso é da etapa do CRIVO.

## 0A. Ajustes da revisão humana de 22/12 (feitos em 2026-12-23, ESQUADRO)

Sessão Figma `e418ef52-8eb3-47fa-b623-59ce2fb36a27`, arquivo `FPdB8RymAnN81pbKfizdzE`, seção `191:4113`. Capturas "antes" e "depois" em `docs/design/f27-capturas-r22-12/`. **A aprovação da versão é da pessoa; nada aqui marca aprovação.**

| Crit. | Como foi resolvido | Estado |
|---|---|---|
| 1 | Seção aberta: 44 frames de 362 pt (43 telas + folha `F27-F`) antes desta rodada; as 6 telas da seção 6 de `docs/product/ux-ui-mapeamento.md` (lista e criar/editar serviço, lista e criar/editar peça, movimentação) estão cobertas. Esta rodada somou 5 telas: **M9, M10, S18, P19, P20** → **48 telas + folha**. **Divergência:** o mapeamento cita "descrição" no serviço; os frames e a API da F11 não têm esse campo (não inventei). Decisão da pessoa | Feito; divergência aberta |
| 2 | P16 `246:874` conferido por imagem (`depois-P16.png`). Frames de sucesso criados: **S18** `294:5907` (serviço atualizado), **P19** `294:6031` (peça cadastrada), **P20** `294:6130` (peça atualizada), com o Banner Sucesso reaproveitado. Religados: S16 "Tentar novamente" → S18, P9 (1,5 s) → P19, P18 "Tentar novamente" → P20 | Feito |
| 4 | **Present não acionável pelo MCP; a pessoa percorre a partir de S3** e o registro vai a `figma.md`. Voltar de P12: só se chega a P12 por M1 ("Ver histórico desta peça") e por M7, então voltar a M1 segue a pilha de navegação. Parece intencional, mas **a decisão é da pessoa (D4)**; se não for, aponta para P1 | Pendente da pessoa |
| 5 | **Não refiz a medição de texto e ícone por script** nos frames alterados e novos (a medição da seção 8 vale para os 36 + 7 frames anteriores). Conferi por imagem o anel de foco em M3, M4, M5, M9, M10, P10, P19 e S18 e realinhei os anéis onde o layout mudou (M3, M4, M5, M9, M10, P10, P11, P18, P19, P20). **P11, P18, P20 e M10 só têm o anel conferido por posição, não por imagem** (P11 e P18 não revistos; P20 clone de P19; M10 visto na rodada anterior). O contraste do selo Inativo foi recalculado e testado | Parcial; o CRIVO reproduz as medições |
| 6 | Versão nomeada e link: **só a pessoa gera** (o MCP não cria versão). Distância da `main` revisada: 307 e 3; o "91" do briefing **não se reproduz** (a BUSSOLA mediu 0 e 0 contra `origin/main` e 0 e 325 contra a `main` local). Registro em `figma.md` | Pendente da pessoa |
| 8 | Exceção da F39 mantida em `figma.md`; o ADR-056 (proposto) é do CARTOGRAFO | Registrado |
| 10 | Alinhado à F16/F15: **M3** motivo obrigatório (erro "Informe o motivo da movimentação."); **M4** ajuste por **contagem final** (rótulo "Contagem final (un.) *", ajuda "Informe quantas unidades existem agora. O sistema calcula a diferença.", erro "A contagem é igual ao estoque atual. Informe um valor diferente."); **M9** novo, contagem negativa = 400; **M5** saída maior que o saldo = **400 `ESTOQUE_INSUFICIENTE`** (não 409); **M10** novo, **409 `GRAVACAO_SIMULTANEA`** só para espera de lock; "Motivo *" obrigatório em M1 a M8; **P10, P11 e P18 sem o interruptor de situação** (o PUT ignora `ativo`; não há tela de inativar peça nesta feature) | Feito; a pessoa aprova texto e chave i18n de P10 |
| 12 | Selo Inativo ganhou ícone de pausa (`294:712`, petro, 14 × 14) além do texto; **sugestão minha, a pessoa decide**. Contraste: texto e ícone petro sobre `#EDE9E4` = 10,03:1; o 4,44:1 citado na revisão é o **traço** cinza `#6E6A66` do selo, que exige 3:1 e passa; texto secundário cinza sobre `#F7F5F2` e sobre branco ≥ 4,5:1 (teste em `contraste-f27.test.mjs`) | Feito; ícone a decidir |
| 14 | `get_comments` foi **negado** (permissão não concedida); **não li os comentários do arquivo**. Os textos dos frames alterados foram relidos; nomes de camada com "409" corrigidos nos frames afetados. A pessoa precisa conceder a permissão ou ler os comentários | Parcial |
| 15 | Banner de erro: F27 e F28 usam o componente OP-002 Banner (triângulo); **F26 usa quadro local "Aviso de erro" (círculo, padding 13, largura 328)** e a F41 também usa círculo. Não editei F26, F28 nem F41. **A pessoa escolhe o ícone** e a F26 deve virar instância do componente. `placeholderError` (`209:2039`) e botão 44 × 44 (`20:1516`, `20:1592`) seguem **sem aprovação** | Parcial; decisões da pessoa |

**Chaves de texto novas (propostas para a ORLA):** `catalogo.movimentacao.erro.motivoObrigatorio`, `catalogo.movimentacao.erro.quantidadeInvalida.ajuste`, `catalogo.movimentacao.erro.ajusteIgual`, `catalogo.movimentacao.erro.estoqueInsuficiente`, `catalogo.movimentacao.erro.gravacaoSimultanea`, `catalogo.movimentacao.motivo.ajuda`, `catalogo.servicos.atualizado`, `catalogo.pecas.cadastrada`, `catalogo.pecas.atualizada`, `catalogo.pecas.editar.codigoNaoEditavel`, `catalogo.pecas.editar.saldoPorMovimentacao`. Divergência de nome entre o ADR-055 e o código da F16 (`quantidade.insuficiente`, `quantidade.invalida`, `tipo.obrigatorio`): a ORLA segue o código.

**Observações de layout:** em M3 e M4 as mensagens de erro alongam o conteúdo (em M4 cerca de 15 px além da área de rolagem); o conteúdo rola e o anel de foco do link "Ver histórico" foi desenhado no ponto visível.

## 0. Ajustes da revisão humana (2026-11-26)

| Crit. | Pedido | Como resolvi | Estado |
|---|---|---|---|
| 2 | Frames de erro e carregando na edição de serviço; carregando na edição de peça | **S14** `246:855` (editar serviço, carregando), **P16** `246:874` (editar peça, carregando), **S15** `247:884` (editar serviço, erro 400), **S16** `247:980` (editar serviço, falha de conexão). Ligados ao fluxo: S10 → Salvar → S15; tecla 3 em S10 → S14; tecla 3 em P10 → P16; S14 e P16 abrem S10 e P10 em 1,5 s | Feito. **Não bloqueia a F36** (nenhum frame novo muda estrutura; reaproveitam os mesmos componentes). Registrado em `figma.md` |
| 4 | Percorrer em modo Present e provar o retorno de P12, S5 e P5 | **Não consegui acionar o modo Present** (o MCP não o abre). Evidência no lugar: releitura do grafo gravado, frame a frame (seção 7): **P12** → voltar vai a M1 e M1 volta a P1; **S5** → voltar vai a S1; **P5** → voltar vai a P1. Nenhum frame sem saída | **Parcial.** Falta a pessoa percorrer o clique real |
| 5 | Folha de foco da F27 e anel revisado por imagem além de P1 e M5 | Folha **F27-F** `251:921` criada (362 × 1.905; 12 controles, com contraste medido). Revisei por imagem os anéis dos frames da seção, além de P1 e M5; achei **a lacuna do seletor Serviços/Peças sem anel em 11 frames** (S1 a S5, S13 e P1 a P5) e corrigi, renumerando a ordem de foco | Feito. O CRIVO reproduz o contraste (seção 8) |
| 6 e 8 | Registro por escrito da aprovação com ressalvas e da exceção da F39 | `docs/design/figma.md`, seção "F27 · Registro de aprovação" | Feito |
| 9 | Falha de rede nos formulários de serviço e de peça, e erro na edição de serviço | **S16** (editar serviço), **S17** `247:1040` (novo serviço), **P17** `248:1220` (nova peça), **P18** `248:1332` (editar peça), mais **S15** (erro 400 na edição de serviço). O banner de erro não apaga o que a pessoa digitou | Feito |
| 10 | Registrar a premissa "saída maior que o saldo bloqueia" | Registrada em `figma.md` como premissa confirmada: M5 mostrava o 409 e os textos eram suposição até a F16. **Substituído em 2026-12-23:** M5 mostra 400 `ESTOQUE_INSUFICIENTE`, conforme o contrato da F16 (seção 0A) | Feito |
| 13 | `Intl.NumberFormat` pt-BR | Dono: ORLA, verificar no Hermes (iOS e Android). Eu conferi nos frames **R$ 1.234,50** (cartão "Revisão completa" na S1) e **1,5 hora** (cartão "Alinhamento e balanceamento" na S1) | Frames conferidos; verificação no Hermes é da ORLA |
| 15 | Paridade visual da F26/F41 depois da edição de componentes compartilhados | Seção 6. Conferi por imagem 2 cabeçalhos da referência F41 e um frame da F28 com campo em erro; sem quebra de layout. **Não tenho captura "antes" desses frames**, então não provo pixel a pixel. O token `placeholderError` segue **sem aprovação** | Parcial |

**Reconferência de 2026-11-30 (sessão nova, só leitura no Figma, nada editado):**

- A seção `191:4113` tem **43 frames de tela** `F27-S/P/M…` e a folha `F27-F` (`251:921`), nos mesmos ids da seção 4. A seção ainda se chama "aprovado com ressalvas em 2026-11-24".
- Grafo relido por script no arquivo (inclui reações dentro de instâncias): **164 reações, 43 frames alcançáveis a partir de S3, 0 órfãos, 0 sem saída**, igual à seção 7. Retornos: **P12** → M1, M1 → P1 (também P13, P14, P15); **S5** → S1 e P5; **P5** → P1 e S5; **S14** → S1 e S10; **P16** → P1 e P10; **S15** → S1 e S16.
- **Continua sem fazer:** o modo Present (o MCP não o aciona), a versão nomeada do arquivo, o leitor de tela real, e o "antes" dos frames da F41/F28. Esses itens seguem com a pessoa, como em `figma.md`.
- Não li as instruções de ferramenta do Figma (`get_figma_skill` não está disponível nesta sessão); usei só leitura.

**Revisão de 2026-12-22 (ESQUADRO, só leitura no Figma, nada editado):** a pessoa manteve a aprovação com ressalvas e **não liberou o gate do ADR-007**. Conferi P1, P10, S10 a S12 e o texto de S1 por imagem e por leitura de nós, e varri os 43 frames e a folha `F27-F` atrás de dado pessoal (0 ocorrências). Achado: P10 não tem campo de quantidade, mas **não tem frase** dizendo que o saldo muda por movimentação (só o botão "Movimentar estoque"); a pessoa decide. Resultado completo, método da conferência de F26, F41 e F28 (sem captura anterior) e pendências com dono: `figma.md`, seção "F27 · Revisão de 2026-12-22". As dúvidas 1 a 5 e a origem de cada resposta estão na seção 3 e em `figma.md`; **a 5 (histórico sem usuário) é premissa minha, não confirmada.**

## 1. Base dos frames: a F39 continua sem wireframe aprovado

O wireframe aprovado da F39 não existe (`docs/design/F39-redesenho-wireframes-navegacao.md` segue "BLOQUEADO"). A base foi a referência `FPdB8RymAnN81pbKfizdzE`, como na F26. **Foi escolha minha, não decisão da pessoa.** Se a F39 mudar a estrutura de alguma tela, os frames afetados precisam ser refeitos. Quem decide: a pessoa.

## 2. Onde está o trabalho

- Arquivo `FPdB8RymAnN81pbKfizdzE`, página `20:2132` "02 — Alta fidelidade", **seção `191:4113`** "F27 — Catálogo e Estoque", com **48 frames de telas** de nível superior desde 2026-12-23 (eram 43; somam-se M9, M10, S18, P19 e P20; 362 pt de largura; 742 de altura na maioria, P10 com 817, P11 com 937 e P18 com 889), nomeados `F27-<código> …`, mais a folha de foco `F27-F` (`251:921`). A seção deixou de se chamar "aguardando aprovação".
- Cada frame tem a camada "Foco por controle (sobreposição de especificação; ocultar para paridade)" e, abaixo dele, a "Anotação de acessibilidade" (ordem de foco, rótulo, o que o leitor anuncia).
- Ponto de partida do fluxo: **S3** (`197:4263`, carregando), que abre a lista de serviços (S1) depois de 1,5 s.
- Nada fora da seção foi alterado, exceto os componentes compartilhados listados na seção 6.

## 3. Dúvidas do briefing: premissas confirmadas na revisão de 2026-11-24

| # | Dúvida | O que fiz | Estado |
|---|---|---|---|
| 1 | Depende da F39 | Ver seção 1 | Exceção aceita em 2026-11-24 (ver `figma.md`); segue aberta até a F39 ter wireframe aprovado |
| 2 | Histórico: tela própria ou seção do detalhe? | **Tela própria** (P12 a P15), aberta por "Ver histórico desta peça" | **Confirmada** |
| 3 | Posição do Catálogo na barra inferior | Terceira aba, entre Clientes e Financeiro. **A barra do arquivo tem 4 abas**, não as 5 da F34; não inventei a quinta | **Confirmada** (3ª aba de 4) |
| 4 | Saída maior que o saldo bloqueia? | **Bloqueia**, agora com o contrato da F16: **400 `ESTOQUE_INSUFICIENTE`** (campo `quantidade`), mensagem "O estoque atual é 12 un. Informe até 12." (M5). O 409 ficou só para `GRAVACAO_SIMULTANEA` (M10) | **Confirmada** (bloqueia). Código e campo alinhados à F16 em 2026-12-23 (seção 0A); a redação final do texto é aprovada pela pessoa |
| 5 | Histórico mostra o usuário? | **Não mostra** (sem dado pessoal no arquivo) | Premissa; não consta entre as confirmadas na revisão |

Outras escolhas minhas, sem pergunta no briefing:

- **Editar peça não tem campo de quantidade** (P10, P11): a quantidade aparece só como "Estoque atual" (leitura) e muda por movimentação. O wireframe F24 prevê "Quantidade em estoque" na edição; divirjo porque o critério da feature e o modelo (`MovimentacaoEstoque`) tratam o saldo como resultado de movimentações. **Confirmado na revisão de 2026-11-24.**
- **"Saldo após a saída: 10 un."** aparece em M2, M6 e M8. É um auxílio calculado no cliente (estoque atual − quantidade); **não vem do contrato da F16** e pode sair sem afetar o resto. **Confirmado na revisão como cálculo no cliente.**
- Alerta "Estoque baixo" quando `quantidade <= mínimo` (ADR-035), calculado no service; a Vela de ignição (4 un., mínimo 4 un.) mostra o alerta de propósito.

## 4. Os frames

| Código | Tela e estado | Id |
|---|---|---|
| S1 | Serviços, lista preenchida | `194:4122` |
| S2 | Serviços, vazio | `197:4195` |
| S3 | Serviços, carregando (ponto de partida) | `197:4263` |
| S4 | Serviços, erro de carregamento | `197:4317` |
| S5 | Serviços, busca sem resultado | `197:4387` |
| S6 | Novo serviço, formulário vazio | `198:4367` |
| S7 | Novo serviço, erro de validação (400) | `198:4433` |
| S8 | Novo serviço, nome repetido (409) | `198:4514` |
| S9 | Novo serviço, salvando | `198:4590` |
| S13 | Novo serviço, sucesso | `198:4658` |
| S10 | Editar serviço ativo | `198:4750` |
| S11 | Editar serviço inativo | `198:4821` |
| S12 | Confirmar inativação | `198:4897` |
| P1 | Peças, lista preenchida com "Estoque baixo" | `198:4976` |
| P2 | Peças, vazio | `198:5127` |
| P3 | Peças, carregando | `198:5201` |
| P4 | Peças, erro de carregamento | `198:5259` |
| P5 | Peças, busca sem resultado | `198:5333` |
| P6 | Nova peça, formulário vazio | `199:4825` |
| P7 | Nova peça, erro de validação (400) | `199:4903` |
| P8 | Nova peça, código repetido (409) | `199:5001` |
| P9 | Nova peça, salvando | `199:5089` |
| P10 | Editar peça (sem campo de quantidade) | `199:5169` |
| P11 | Editar peça, erro de validação (400) | `201:4981` |
| P12 | Histórico da peça, preenchido | `202:5051` |
| P13 | Histórico da peça, vazio | `202:5125` |
| P14 | Histórico da peça, carregando | `202:5190` |
| P15 | Histórico da peça, erro | `202:5246` |
| M1 | Movimentar estoque, vazio | `203:5082` |
| M2 | Movimentar estoque, preenchido | `203:5146` |
| M3 | Movimentar estoque, erro 400 (tipo, quantidade e motivo) | `203:5217` |
| M4 | Movimentar estoque, ajuste com contagem igual ao saldo e sem motivo (400) | `203:5299` |
| M5 | Movimentar estoque, saída maior que o saldo (400 `ESTOQUE_INSUFICIENTE`) | `203:5380` |
| M6 | Movimentar estoque, registrando | `204:5214` |
| M8 | Movimentar estoque, erro de conexão | `204:5245` |
| M7 | Movimentação registrada, com estoque baixo | `204:5275` |
| S14 | Editar serviço, carregando (novo em 2026-11-26) | `246:855` |
| P16 | Editar peça, carregando (novo) | `246:874` |
| S15 | Editar serviço, erro de validação (400) (novo) | `247:884` |
| S16 | Editar serviço, falha de conexão ao salvar (novo) | `247:980` |
| S17 | Novo serviço, falha de conexão ao salvar (novo) | `247:1040` |
| P17 | Nova peça, falha de conexão ao salvar (novo) | `248:1220` |
| P18 | Editar peça, falha de conexão ao salvar (novo, 362 × 889 depois de tirar o interruptor) | `248:1332` |
| M9 | Movimentar estoque, ajuste com contagem negativa (400) (novo em 2026-12-23) | `294:5758` |
| M10 | Movimentar estoque, outra gravação em andamento (409 `GRAVACAO_SIMULTANEA`) (novo) | `294:5839` |
| S18 | Lista de serviços, sucesso (serviço atualizado) (novo) | `294:5907` |
| P19 | Lista de peças, sucesso (peça cadastrada) (novo) | `294:6031` |
| P20 | Lista de peças, sucesso (peça atualizada) (novo) | `294:6130` |

A folha de foco `F27-F` (`251:921`) é especificação, não tela, e por isso fica fora desta contagem de 48. P10 passou de 885 para 817 pt de altura e P11 de 1.005 para 937 (sem o interruptor de situação).

**Lacunas conhecidas:** os frames de sucesso de edição de serviço (S18), cadastro de peça (P19) e edição de peça (P20) agora existem. Ligações: S16 → "Tentar novamente" → S18; P9 → P19 em 1,5 s; P18 → "Tentar novamente" → P20. S11 continua indo direto a S1.

## 5. Componentes

### Reaproveitados (F28/F41 e F26)

Botão `174:3037`, Campo de texto `174:3063` (variante Erro editada, ver seção 6), Banner, Busca `20:1532`, Navegação inferior, cabeçalhos principais `20:1592` e `20:1516`.

### Novos (7), cada um com a justificativa

| Componente | Id | Por que nenhum existente resolve |
|---|---|---|
| Badge de catálogo | `191:4124` | "Estoque baixo" (primary, ícone + texto) e "Ativo/Inativo" precisam de selo com ícone; o Banner é de largura total |
| Card de serviço | `192:4154` | O cartão de cliente é de pessoa (avatar, telefone); serviço tem nome, valor e tempo |
| Card de peça | `192:4185` | Peça tem código, saldo, mínimo, preço e ação de movimentar |
| Seletor segmentado | `193:4158` | A aba Serviços/Peças e o Tipo da movimentação precisam de duas e três opções exclusivas; não há equivalente |
| Alternância Ativo-Inativo | `198:4357` | O catálogo pede ativar e inativar sem excluir; não há controle de estado binário |
| Diálogo de confirmação | `198:4358` | A inativação pede confirmação; a F26 só tem diálogo de sair do formulário, com outro conteúdo |
| Linha de movimentação | `202:5048` | Linha do histórico: tipo, quantidade com sinal, motivo e data |

## 6. Edições em componentes compartilhados (efeito além da F27)

- **Campo de texto, variante Erro:** texto de apoio com a cor `color/text/placeholderError` (`209:2039`, **token proposto por mim**, ainda sem aprovação) para o placeholder em campo com erro passar 4,5:1.
- **Cabeçalhos `20:1592` e `20:1516`:** alvo de toque do botão levado a 44 × 44 pt. Afeta as instâncias das telas de referência que usam esses cabeçalhos.
- **Paridade F26/F41/F28 (conferida em 2026-11-26, por leitura do arquivo e por imagem):**
  - Os cabeçalhos `20:1592` e `20:1516` têm, fora da F27, **4 instâncias**, todas na referência F41 (frame `20:1065`: telas 1q, 1r, 1t e 1u; ids `20:1517`, `20:1593`, `20:1599`, `20:1524`). Medem 360 × 56, com o botão de 44 × 44 e sem sobreposição com o título (vi `20:1517` e `20:1593`). **A F26 não usa esses dois cabeçalhos** (usa o `174:3018`), então não foi afetada por esta edição.
  - O Campo de texto em erro aparece, fora da F27, em **4 frames da F28** (N2 `177:3549`, P7 `185:4342`, D12 `226:5437`, P13 `227:5437`) e na F27. Vi N2: layout intacto, texto de apoio legível. A F28 não é da F27: **é efeito colateral que a pessoa precisa saber.**
  - **Não tenho captura "antes" desses frames**, então a conferência prova que nada quebrou, não que cada pixel é igual. A planilha `F41-valores-fpdb8.md` descreve o botão de usuário do cabeçalho `10:981`/`20:1079` com 36 × 36; não li de volta se os cabeçalhos `20:1516` e `20:1592` tinham 36 × 36 antes, e não afirmo.
  - **Pendente com dono:** a pessoa aprova o token `color/text/placeholderError` (`209:2039`) e a mudança 36 → 44 nas telas da F41; sem isso a F41 e a F28 não são paridade exata com o que foi aprovado antes.
- **Seletor segmentado:** ajuste de espaçamento para o alvo de 44 pt.
- **Busca `20:1532`:** o traço do ícone da lupa passou a usar `color/text/placeholder` (`89:716`); antes media 2,5:1 e reprovava em 3:1 (WCAG 1.4.11).
- **Linha de movimentação:** os textos de tipo e quantidade de "Entrada" ligados à variável existente `color/spring green/34` (primitiva; **não criei token semântico de sucesso**).

## 7. Navegação (modo Prototype)

Lido de volta do arquivo em 2026-11-26, relendo cada frame por id e incluindo as reações de nós dentro de instâncias: **164 ligações; 43 frames alcançáveis a partir de S3, 0 órfãos, 0 sem saída; todos chegam a S1.** (A primeira leitura da noite deu 128 porque não olhava dentro das instâncias; a contagem de 140 da entrega anterior era de 36 frames.) A conferência foi por leitura do grafo gravado. **O MCP não aciona o modo Present, e não percorri o clique real.**

**Retornos pedidos na revisão (crit. 4), lidos no grafo:** S5 → voltar → S1. P5 → voltar → P1. P12 → voltar → M1, e M1 → voltar → P1 (P12 não volta direto a P1: passa por M1. Se a pessoa preferir voltar direto, é uma troca de destino). S12 → Voltar → S10 e Inativar → S11.

**Atualização de 2026-12-23:** reli só as reações dos frames que alterei (M4, M8, M9, M10, S16, S18, P9, P18, P19, P20) e religuei as ligações citadas abaixo. **Não refiz a contagem do grafo inteiro** (164 ligações em 43 frames vale para a leitura de 2026-11-30); o grafo atual tem 48 telas e precisa de nova contagem pelo CRIVO. A tecla de atalho e os destinos herdados de S13 e P1 foram copiados para S18, P19 e P20.

**Ligações novas desta revisão (2026-11-26):**

| De | Ação | Para |
|---|---|---|
| S10 | Salvar alterações | S15 (erro 400) → S16 (falha de conexão) → S1 |
| S10 | tecla 3 | S14 (carregando), que abre S10 em 1,5 s |
| S8 | Salvar | S17 (falha de conexão) → S9 → S13 |
| P8 | Salvar | P17 (falha de conexão) → P9 → P1 |
| P10 | tecla 3 | P16 (carregando), que abre P10 em 1,5 s |
| P11 | Salvar | P18 (falha de conexão) → "Tentar novamente" → P20 (sucesso) |
| S16 | Tentar novamente | S18 (sucesso, serviço atualizado) |
| S14, P16 | voltar | S1, P1 |

A tabela abaixo é a da entrega de 2026-11-24 e continua valendo, exceto onde a tabela acima a substitui.

| De | Ação | Para |
|---|---|---|
| S3 | espera 1,5 s | S1 |
| S1 | cartão de serviço ativo / inativo | S10 / S11 |
| S1 | Novo serviço | S6 |
| S1 | aba Peças | P1 (nos estados S2 a S5, o estado equivalente P2 a P5) |
| S1 | busca | S5 |
| S6 → S7 → S8 → S9 | Salvar (cadeia demonstrativa) | S9 vai a S13 em 1,5 s |
| S10 | alternância | S12 |
| S12 | Inativar / Voltar | S11 / S10 |
| S11 | alternância | S10 |
| S10, S11 | Salvar alterações | S1 |
| P1 | cartão de peça / "Movimentar estoque" | P10 / M1 |
| P1 | Nova peça | P6 |
| P6 → P7 → P8 → P9 | Salvar (cadeia demonstrativa) | P9 vai a P19 (sucesso) em 1,5 s; P19 tem a lista de peças |
| P10 | Salvar → P11 (erro) → P1; botões compactos | P11 / M1 |
| P12 | Movimentar estoque | M1 |
| P14 | espera 1,5 s | P12 |
| P15 | Tentar novamente / Voltar | P14 / M1 |
| M1 → M3 → M4 → M9 → M5 → M10 | Registrar (cadeia demonstrativa; M4 agora vai a M9, M8 a M10) | próximo erro |
| M8 | Registrar / Tentar novamente | M10 (409, outra gravação em andamento) |
| M10 | Registrar | M6, e M6 vai a M7 em 1,5 s |
| M2 | Registrar | M6 |
| M7 | Movimentar estoque / voltar | M1 / P1 |
| M1 a M8 | "Ver histórico desta peça" | P12 |
| Todo formulário | voltar e Cancelar | S1 ou P1 |

Teclas 2, 3 e 4 nas listas levam aos estados vazio, carregando e erro (como na F26).

**Sem destino de propósito:** abas Ordens, Clientes e Financeiro; botão de usuário; seletor "Tipo" (abrir lista); itens do histórico. (A alternância de situação da peça saiu de P10, P11 e P18 em 2026-12-23.)

## 8. Acessibilidade (medição de 2026-11-24)

Medido por script no arquivo, com a luminância relativa do WCAG 2.2, sobre os 36 frames (sem a camada de foco e sem as anotações), empilhando fundo e opacidade dos ancestrais.

- **Texto:** 527 trechos; **menor razão 4,68:1; 0 abaixo do mínimo.**
- **Ícones e traços:** 267; **menor razão 3,56:1; 0 abaixo de 3:1.** Uma primeira medição achou 2 traços da lupa em 2,5:1, corrigidos (seção 6) e remedidos.
- **Selo Inativo (2026-12-23):** texto e ícone de pausa petro sobre `#EDE9E4` = 10,03:1; traço cinza `#6E6A66` sobre `#EDE9E4` = 4,44:1 (mínimo 3:1 para traço, passa); cinza sobre branco e sobre `#F7F5F2` ≥ 4,5:1. Reproduzido em `contraste-f27.test.mjs`.
- **Alerta "Estoque baixo":** primary com ícone e texto; não depende só de cor.
- **Frames novos (S14 a S17, P16 a P18), medidos em 2026-11-26 pelo mesmo método:** texto, 76 trechos, **menor razão 4,93:1** ("Carregando serviço…"); ícones e traços, 26, **menor razão 6,26:1**; banner de erro 6,26:1 nos 5 frames que o têm; 201 preenchimentos e traços, **0 soltos** (todos ligados a variável); 76 textos, **0 sem estilo**. As contagens abaixo (527 textos, 267 ícones, 1.374 preenchimentos) são dos 36 frames originais e **não foram refeitas para os 43**; os 7 frames novos foram medidos à parte, acima.
- **Alvo de toque:** todos os controles com reação ≥ 44 × 44 pt (diálogo 270 × 50). As abas sem destino não foram medidas como controle.
- **Foco visível:** a camada de foco desenha um anel em cada controle navegável e um selo numerado com a ordem. Padrão da F26: botão e cartão com anel petro de 2 pt e respiro branco de 2 pt; campo com borda primary de 2 pt por dentro; botão de cabeçalho e aba com anel branco de 2 pt por dentro; selo branco sobre primary (5,41:1). Primary sobre petro não passa (≈ 2,2:1), por isso o selo não usa essa combinação.
- **Folha de foco da F27 (`F27-F`, `251:921`, criada em 2026-11-26):** cópias reais dos controles (não desenhos novos) com o anel que está nos frames: botão primário e secundário, campo de texto, alternância Ativo · Inativo, seletor segmentado, busca, cartão de serviço, cartão de peça, botão dentro do cartão de peça, cabeçalho (voltar), aba da navegação inferior e o link "Ver histórico desta peça". **Contraste do anel, calculado pela fórmula de luminância do WCAG 2.2 (critério 1.4.11, mínimo 3:1) com as cores dos nós:** anel petro sobre o fundo da tela 11,14:1; anel petro sobre o branco do cartão 12,12:1; anel branco sobre o cabeçalho petro 12,12:1; borda primary do campo sobre o fundo 4,97:1 e sobre o branco 5,41:1. O CRIVO reproduz essas cinco razões. A faixa branca do anel duplo não sustenta o contraste (branco sobre o fundo claro mal aparece): ela só separa o anel do controle; quem passa de 3:1 é a faixa petro.
- **Revisão do anel por imagem:** além de P1 e M5, revi os frames de lista e de formulário. **Achado:** o seletor Serviços/Peças (e o seletor do M1) **não tinha anel nem número de foco** em S1 a S5, S13 e P1 a P5 (11 frames). Corrigi: copiei o anel do seletor do M1, renumerei a ordem de foco e atualizei a anotação de cada frame. **Não refiz a medição de contraste dos anéis frame a frame**; vale a medição da folha F27-F, que usa as mesmas cores.
- **Cor não é o único sinal:** erro com ícone e texto; obrigatório com `*`; situação com texto.
- **Rótulos de leitor:** "Perfil do usuário, botão" é **rótulo proposto por mim** (o arquivo não nomeia o botão).
- **Risco para a implementação:** o cartão de peça traz a ação "Movimentar estoque" dentro dele. No app, a ação deve ser **irmã** do corpo do cartão, nunca botão dentro de botão.
- **Leitor de tela real (VoiceOver, TalkBack):** não testado.

## 9. Tokens e tipografia (contagem de 2026-11-24)

- **1.374 preenchimentos e traços sólidos visíveis, 1.374 ligados a variável (0 soltos).** Uma primeira contagem achou 2 soltos na Linha de movimentação, religados.
- **527 textos, 527 com estilo de texto.**
- `petro` (`1:13`) e `primary` (`1:29`) entram por variável. Único token novo: `color/text/placeholderError` (proposto, seção 6). O nome segue `<categoria>/<papel>/<estado>`.

## 10. Chaves de texto (i18n), proposta para a ORLA

Formato `area.componente.texto`. Exemplos: `catalogo.servicos.titulo`, `catalogo.servicos.vazio.titulo`, `catalogo.pecas.estoqueBaixo`, `catalogo.pecas.card.movimentar`, `catalogo.movimentacao.erro.saidaMaiorQueEstoque`, `catalogo.movimentacao.sucesso.registrada`. Valores em R$ e "1,5 hora" devem sair de `Intl` (pt-BR), não de texto fixo.

## 11. Dados fictícios

Tudo inventado; nenhum dado pessoal (clientes, telefones, CPF, placas, e-mails) nas telas. Peças e serviços de exemplo: Filtro de óleo (FO-1023), Pastilha de freio (PF-2045), Vela de ignição (VI-3310), Óleo 5W30 (OL-5030); Troca de óleo, Troca de correia dentada, Alinhamento e balanceamento, Revisão completa (R$ 1.234,50, trocado em 2026-11-26 de "Revisão de freios, R$ 150,00" para exibir um valor com separador de milhar). Números de OS `OS-0001` a `OS-0004` e datas de 18/11 a 24/11/2026 são inventados. **LGPD:** não há dado pessoal; base legal e retenção não se aplicam.

## 12. O que não consegui fazer ou verificar

- **Aprovação formal:** a aprovação com ressalvas de 2026-11-24 vem do briefing da revisão; não vi o registro original da pessoa. Está transcrita em `figma.md`.
- **Modo Present / clique real:** o MCP não o aciona; não percorri o clique. Vale o que li do grafo (seção 7). A pessoa precisa percorrer S3 → S1 → … no Present.
- **Leitor de tela real e link restrito à equipe:** não testados.
- **Instruções das ferramentas do Figma** (`get_figma_skill`, `skill://figma/figma-use/SKILL.md`): não consegui lê-las nesta sessão; trabalhei em passos pequenos, conferindo cada um por `get_screenshot` e por leitura de volta do arquivo.
- **Conferência visual:** vi por imagem P1, M5, S1, a folha F27-F e os frames de erro novos; as demais telas foram medidas por script.
- **Link da versão do arquivo:** o Figma não me devolveu um link de versão nomeada pelo MCP; está em `figma.md` o que consegui registrar e o que falta.
- **Frames de sucesso** de edição de serviço, cadastro e edição de peça: criados em 2026-12-23 (S18, P19, P20).
- **Contrato da F16:** a rodada de 2026-12-23 alinhou os frames ao contrato (400 `ESTOQUE_INSUFICIENTE`, motivo obrigatório, contagem final no ajuste, 409 só para `GRAVACAO_SIMULTANEA`). Li o contrato nos documentos do repositório; **não testei contra a API**.
- **Comentários do arquivo (crit. 14):** `get_comments` negado; não li.
- **Medição de texto e ícone dos 5 frames novos e dos alterados:** não refeita por script (seção 0A, crit. 5).
- **Present, versão nomeada e link:** continuam com a pessoa.
- **PRD da F27:** não encontrei arquivo no repositório (`docs/product/`); os critérios vieram do briefing.
- **Capturas no repositório:** em `docs/design/f27-capturas-r22-12/` há as capturas "antes" (da revisão) e as "depois" desta rodada (M1, M3, M4, M5, M9, M10, P10, P16, P19, P20, S18 e S1 com o selo Inativo). Não há "depois" de P11 e P18.

## 13. Próximo passo

1. **CRIVO** (etapa 2 de 2): reproduz as medições das seções 8 e 9 (texto, ícones e os anéis de foco da folha `F27-F`), confere o grafo de navegação (164 ligações) e os 7 frames novos.
2. **A pessoa:** percorre o protótipo em modo Present (S3 → S1 → …), salva uma versão nomeada do arquivo no Figma, aprova o token `placeholderError` e a mudança do botão do cabeçalho para 44 pt nas telas da F41/F28.
3. **ORLA** (F36): só inicia com o registro de `figma.md` completo (ADR-007); verifica `Intl.NumberFormat` pt-BR no Hermes (iOS e Android) e usa o handoff (componentes, chaves i18n, ação irmã no cartão de peça).
