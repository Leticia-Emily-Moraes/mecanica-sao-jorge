# F45 · Fechamento da paridade F26 × app (rodada 11)

Autoria: ESQUADRO (etapa 5 de 7). Data: 2026-11-30. Arquivo Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção F26 `106:2097`. Sessão Figma `ca89914f-1077-4bf0-9c9c-db597bd61b66`. Branch `docs/f45-revisao-sprint-02-rodada-2`.

Este documento fecha a conferência de paridade das 7 telas da F26 com o app e **substitui, para a ORLA, a lista da rodada 7** onde houver diferença. A F26 **segue sem aprovação registrada pelo PO** (não consegui ler comentários: `get_comments` negado antes e não contornado). Nenhum código de produto foi alterado e nenhum nó do Figma foi escrito nesta rodada (só leitura).

## 1. Como cada célula foi conferida (e o que isso vale)

| Fonte | O que é | Vale como |
|---|---|---|
| **Par** | frame do Figma lido por `use_figma` e capturado, ao lado da captura do app em `f45-capturas/pares/` (iOS 402 × 874, dados fictícios) | prova visual lado a lado, em aparelho diferente do alvo (360 × 740) |
| **Frame × código** | frame do Figma lido ao vivo (texto, fonte, cor, medida, id do nó) contra `apps/mobile/src` e `theme/tokens.ts` | **leitura de código, não captura renderizada**: prova que o código declara o mesmo valor, não que a tela pinta igual |
| **Sem frame** | o Figma não tem o estado | lacuna de design, não divergência do app |

Nenhuma célula tem captura do app em 360 × 740 nem leitor de tela: sem Android, sem simulador 360 × 740 e sem aparelho nesta máquina. Fica em **F-APP-4 (2026-12-09)**.

## 2. Tela × estado (7 telas, 4 estados)

Frames em `docs/design/f45-capturas/figma-f26-sem-foco/<código>-<nó>.png`.

| Tela | Vazio | Carregando | Erro | Preenchido |
|---|---|---|---|---|
| Lista de clientes | L2 `106:2112`: **par**; L3 `106:2128` (busca sem resultado): frame × código | L4 `109:2402`: **par** | L5 `109:2453`: **par** | L1 `106:2098`: **par**; L6 `106:2146` (aviso): frame × código, divergências D-R11-5 e D-R11-6 |
| Detalhe do cliente | sem frame (cliente sem veículos) | D2 `109:2507`: **par** | D3 `109:2574`: **par** | D1 `106:2159`: **par**; D4 `109:2809`, D5 `109:2877` (aviso): frame × código |
| Criar cliente | C1 `106:2277`: **par** | C2 `110:2535` (salvando): frame × código, **sem divergência** | C3 `106:2409`, C4 `110:2576`, C5 `110:2625`, C6 `110:2674`: frame × código | sem frame (D-PO-4) |
| Editar cliente | não se aplica | E2 `110:2718` (salvando): frame × código; leitura sem frame (o app tem captura própria, sem par) | E3 `110:2762`: frame × código | E1 `106:2300`: frame × código (o app tem captura `app-E1`, sem par montado) |
| Detalhe do veículo | V2 `109:3030`: **par** | V3 `109:2651`: **par** | V4 `109:2723`: **par** | V1 `106:2214`: frame × código; V5 `109:2959` (aviso): frame × código |
| Criar veículo | N1 `106:2334`: **par** | N2 `111:2589` (salvando): frame × código | N3 `106:2440`, N4 `111:2632`, N5 `111:2683`: frame × código | sem frame (D-PO-4) |
| Editar veículo | não se aplica | M2 `111:2729` (salvando): frame × código; leitura sem frame | M3 `111:2775`: frame × código | M1 `106:2368`: **par** |

Diálogo de descartar: X1 `119:905` conferido linha a linha contra `confirm-dialog.styles.ts` (medidas, tokens, empilhamento): **sem divergência de medida**; só PA-06 (X de fechar, decisão do PO). X2 a X4 seguem o mesmo componente; não reli X2 a X4 nesta rodada.

Resumo: dos 37 frames da F26, 13 têm par com captura do app e 24 foram conferidos por frame × código (inclui os 4 diálogos X1 a X4). Há 4 lacunas de design sem frame (leitura de editar cliente, leitura de editar veículo, "preenchido" de criar cliente e de criar veículo) e o detalhe do cliente sem veículos. **A paridade dos estados de erro de campo, salvando e descarte é de leitura de código, não de imagem.**

## 3. Divergências classificadas

### 3.1 De plataforma (não contam, não vão à ORLA)

| Item | Por que é plataforma |
|---|---|
| Barra de status e ilha dinâmica nas capturas do app | o iOS desenha; o frame do Figma não tem |
| Spinner nativo do iOS (`ActivityIndicator`) × desenho do Figma | o componente nativo muda de aparelho |
| Fonte do sistema onde a fonte carregada ainda não entrou | depende da plataforma |
| Margem de 24 pt da exportação (410 × 790 para um frame de 362 × 742) | é do exportador do Figma |
| Frame de 362 × 742 (360 × 740 mais 1 px de borda): margem lateral lida como 17, vale 16 | medida da borda do frame |
| Tamanho da captura (402 × 874) × 360 × 740 | aparelho diferente; a lacuna é F-APP-4 |
| Dados fictícios diferentes (Teodoro Lemos × Maria Souza Fictícia) | massa de teste, não interface |
| Camada "Foco por controle (sobreposição de especificação)" nas capturas antigas e nas 6 com foco | é anotação de design; use `figma-f26-sem-foco/` |
| Quebras manuais do Figma (`⏎`) na faixa do C3, no endereço do E1 e nos diálogos | não entram como `\n` nas chaves i18n |
| Anotação "Alvo de toque 44 × 44" | nota de design; o alvo no app é 48 por `hitSlop` |

### 3.2 Reais, com o esperado para a ORLA

Cada linha traz o id, onde está o frame e o que o código deve ficar. Nenhuma foi corrigida por mim (o limite de 5 correções pequenas da F45 já foi usado: N-05, N-06, LG-04, N-09, LG-03). O destino é o card indicado.

| Id | Onde (frame) | Figma | App hoje | Esperado | Card |
|---|---|---|---|---|---|
| **N-01** | mensagem de erro de campo: C3 `106:2409`, N3 `106:2440` e os demais com erro | ícone de alerta 14 × 14, traço `#B5453D` (`color.text.error`), texto Inter Regular **13** `#B5453D`; ícone em x 17, texto em x 37 (vão de 6 até o texto) | `text-field.styles.ts`: `error` com `typography.caption` (**12**) e **sem ícone** | ícone 14 pt à esquerda com `accessibilityElementsHidden`/`importantForAccessibility="no-hide-descendants"`, vão 6, texto 13. Token novo `typography.fieldError` (Inter Regular 13), ou `typography.caption` subir de 12 para 13 se o PO aceitar o efeito nos outros usos | F-APP-1 |
| **N-03** | todo campo obrigatório (Nome, Placa, Marca, Modelo) | rótulo "Nome completo *" com asterisco | nome acessível só "rótulo" ou "rótulo, detalhe" | `accessibilityLabel` = `"{rótulo}, obrigatório"` e, com erro, `"{rótulo}, obrigatório, erro: {mensagem}"`; chaves i18n novas, sem `*` na chave | F-APP-1 |
| **N-04 / DIV-7** | mesmo conjunto | asterisco em `#B5453D` | asterisco no mesmo `Text` do rótulo, lido pelo leitor ("asterisco") | asterisco em `Text` próprio, cor `color.text.error`, **oculto do leitor** (`accessibilityElementsHidden`, `importantForAccessibility="no"`); o aviso de obrigatório vem do nome acessível (N-03) | F-APP-1 |
| **DIV-6 / PA-03** | histórico vazio do veículo, V2 `109:3030` | título e mensagem **centralizados** | alinhados à esquerda (visível no par `par-V2`) | `textAlign: 'center'` e `alignItems: 'center'` no `EmptyCard` do histórico; manter o rótulo acessível `título. mensagem` | F-APP-3 |
| **DIV-8** | passo entre campos, C1 `106:2277`, E1, N1 e M1 | passo **80** (rótulo 16 + vão 6 + campo 46 + vão 12) | passo **84** (`container.marginBottom: spacing.md` = 16 em `text-field.styles.ts`) | hipótese: `marginBottom: spacing.s12`. **Cuidado:** `form-actions.styles.ts` soma `spacing.lg - spacing.md` (8) ao último campo; trocar o passo muda o espaço campo → botão de 24 para 20. Conferir contra o botão em y 621 (C1, C2) e y 675 (frames com faixa e de veículo) antes de fechar. Não validei a hipótese | F-APP-15 |
| **D-R11-5** | aviso de sucesso, L6 `106:2146` e `106:2156`, D4 `109:2809`, D5 `109:2877`, V5 `109:2959` | texto **Inter Medium 14** branco, vão ícone/texto **10** | `inline-notice.styles.ts`: `typography.label` = Inter **SemiBold** 14 (`tokens.ts:156`), `gap: spacing.s12` (12) | `fontFamily: fontFamily.bodyMedium` com tamanho 14 (token `typography.noticeText`, não existe), e `gap: spacing.s10` (token já existe, `tokens.ts:117`). Corrigir o código **ou** o Figma: o app em SemiBold tem mais peso para texto branco sobre `#3E6E4A`; sinalizo a escolha ao PO, mas o esperado de paridade é o do Figma | novo card, junto de F-APP-2 |
| **D-R11-6** | aviso de sucesso, mesmos frames | caixa de **332** de largura (lida em L6) | largura vem da margem da tela (328 em 360 pt) | conferir em aparelho: 332 > 328 pode ser desenho fora da grade de 16 pt. Se a grade vale, **o erro é do Figma** (328). Não vou à ORLA como mudança; entra no roteiro de F-APP-4 | F-APP-4 |
| **N-06 (invertido)** | aviso de sucesso, D4, D5, V5, L6 | **sem** botão de fechar; duração não consta | botão Fechar presente (`dismiss`, `DISMISS_SLOP`) | **o Figma é que deve ganhar o X** (WCAG 2.2.1). Ação de design, **não** da ORLA; o app não deve remover o botão | design / PO |

Observação sobre F-APP-1: N-01, N-03 e N-04 mexem em `text-field.tsx` e `text-field.styles.ts`. O `TextField` ganha a prop `required` e o ícone de erro numa mesma mudança, para não gerar dois conflitos no mesmo arquivo. Os dois avisos de lint de `exhaustive-deps` em `client-form-fields.tsx:94` e `vehicle-form-fields.tsx:90` ficam para quem abrir esses arquivos.

### 3.3 Aguardam decisão do PO (não passar à ORLA)

| Id | Decisão pedida |
|---|---|
| DIV-2, DIV-3 (PA-05, N-02), DIV-4, DIV-5, DIV-9 | o que vale: Figma ou app; lista da rodada 7 |
| N-07, PA-04 | frames `135:*` na página errada; aprovar ou descartar |
| PA-06 | X de fechar no diálogo de descartar (o app já tem `CloseButton`) |
| **R10-01** | borda do Endereço `#E2DEDA` (1,34:1) em E1, E2, E3 e X2. O app usa `#8C8780`, melhor que o Figma; **corrigir o Figma**, não o app |
| **R10-02** | aviso de finalidade ausente em C3 a C6 no Figma. O app mostra em qualquer estado de criar (`client-form-fields.tsx:137-139`); corrigir o Figma. Com o VIGIA |
| **R10-03** | "Marca *" sem erro no N3 (a faixa diz 3 campos). O app valida a marca (`use-vehicle-form.ts:58-59`); corrigir o Figma |
| **R10-04** | alvo de toque de Voltar e Editar: 44 anotado no Figma, 48 no app por `hitSlop`. **Não é diferença visível, ver 4** |
| Aprovação da F26 | PO; prazo **2026-11-28 vencido** sem registro que eu consiga ler |

## 4. Correção de um dado da rodada 9

A rodada 9 da ORLA (`F45-evidencia-app-orla-rodada-9.md`, linha R10-04) afirma "diferença de medida visível não registrada antes: 36 no app contra 44 no Figma". **Não se sustenta.** Lido ao vivo no Figma (sessão desta rodada): a caixa **visível** do Voltar e do Editar mede 36, raio 8, fill branco a 12%, igual ao app (`header-icon-button.styles.ts`: caixa 36, fundo `onBrandControl`, raio 8, `hitSlop` 6). O 44 é só a **anotação do alvo de toque** (retângulo de especificação). R10-04 vira apenas uma decisão sobre o tamanho do alvo (44 no Figma, 48 no app, 48 é o mínimo do projeto), sem divergência de medida. Não medi o alvo em aparelho.

## 5. Confirmados sem divergência (leitura frame × código)

- Diálogo de descartar X1: medidas, tokens e botões empilhados (`confirm-dialog.styles.ts`).
- Salvando C2: botão com spinner 16 e "Salvando…" sem esmaecer (`button.tsx`), campos em `#F1F5F9` (`surface.skeleton`).
- Faixa de erro (`inline-alert.styles.ts`): padding, vão 10, fundo `#F6E7E5`, borda `#E2B5B0`, texto `#923631` (6,26:1).
- Cabeçalho: caixa de 36 do Voltar/Editar.
- Formulário de cliente: campos, aviso de finalidade só em "novo", "Cancelar" + "Salvar alterações" só em "editar" (`client-form-fields.tsx`).

## 6. O que não verifiquei

- Captura renderizada do app em qualquer célula "frame × código".
- 360 × 740 e Android; VoiceOver, TalkBack e teclado externo.
- Fundo dos selos de status em V1, borda dos campos de meia largura em N1, N3 e M1, foco inicial e retorno do foco do diálogo: li só a cor do texto ou nada.
- Largura de 332 do aviso no app renderizado; a hipótese do passo 80.
- Aprovação da F26 (comentários não lidos).
- Não carreguei a skill `figma-use` (`get_figma_skill` indisponível); usei `use_figma` apenas para leitura. Risco menor.

## 7. Dono e prazo

| Pendência | Dono | Prazo |
|---|---|---|
| Decisões da seção 3.3 e aprovação da F26 | PO | 2026-11-28 (vencido) |
| F-APP-1, F-APP-3, F-APP-15 e o card do aviso (D-R11-5) | ORLA | a definir pelo PRUMO |
| X de fechar no aviso (N-06 invertido) e correções do Figma (R10-01 a R10-03) | design (ESQUADRO, com ok do PO) | após a decisão do PO |
| Aparelho, leitor de tela, capturas 360 × 740 (F-APP-4) | pessoa com aparelho, ORLA | 2026-12-09 |
