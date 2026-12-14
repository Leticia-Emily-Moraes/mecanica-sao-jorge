# F45 · Rodada 13 do ESQUADRO: estado do Figma, aprovação da F26 e conflito do `figma.md`

Autoria: ESQUADRO (etapa 5 de 7). Data: 2026-11-30. Arquivo Figma `FPdB8RymAnN81pbKfizdzE`, sessão `200c23e5-d3ba-4aaa-ada4-4bd2814bb416`. Branch `docs/f45-revisao-sprint-02-rodada-2`.

**Somente leitura no Figma: nenhum nó foi criado, movido, ocultado ou alterado.** Nenhum código de produto foi alterado. Esta rodada não repete a conferência de paridade e a auditoria WCAG das rodadas 6, 7, 10 e 11; ela confirma que o Figma continua como elas o leram, tenta de novo ler a aprovação da F26 e prova como resolver o conflito do `figma.md` (VG-14).

## 1. O que foi verificado e como

| Item | Como | Resultado |
|---|---|---|
| Seção F26 `106:2097` (página `20:2132`) | `use_figma` só leitura (`getNodeByIdAsync`, contagem de filhos) | 130 filhos; 41 frames de primeiro nível; 0 frames ocultos; camada "Foco por controle" em 39 frames, **39 visíveis** (estado restaurado na rodada 10 segue intacto); 0 ids `135:*`/`136:*` na seção (confirma N-07: os frames propostos seguem na página `20:2131`) |
| Título da seção | mesma leitura | "F26 — Clientes e Veículos — protótipo de alta fidelidade **(aguardando aprovação)**" |
| Frame L5 `109:2453` | `get_screenshot`, 410 × 790 (frame 362 × 742 mais margem de exportação) | abre e bate com `f45-capturas/figma-f26-sem-foco/L5-109-2453.png` quanto a estrutura; não refiz a comparação pixel a pixel |
| Comentários e aprovação da F26 | `get_comments` | **negado de novo** ("requested permissions … you haven't granted it yet"). Não contornei |

## 2. Aprovação da F26: o que se pode afirmar

- **Verificado:** o próprio nome da seção no Figma ainda diz "aguardando aprovação". Isso é a única evidência legível por agente.
- **Não verificado:** se existe comentário de aprovação, status de desenvolvimento ("Ready for dev") ou decisão do PO fora do arquivo. Sem `get_comments` não dá para afirmar nem negar.
- **Classificação mantida:** F26 = **Não verificada** (critério 1). Para virar Aprovada, o PO registra por escrito (comentário no Figma com link, ou linha em `docs/product/F45-registro-do-po-e-cards-de-correcao.md`). Se o PO aprovar, basta renomear a seção; eu posso fazer isso quando ele disser (é escrita no arquivo da operação).
- Para destravar a leitura: conceder a permissão de `mcp__figma-remote__get_comments` na sessão.

## 3. Conflito do `figma.md` (D-PO-14, VG-14): resolução provada em clone descartável

A branch **não foi tocada**: a pessoa ainda não autorizou trazer a `main` (CARTOGRAFO registrou isso), e o merge traz 69 arquivos. Provei a resolução num clone em scratchpad.

Comandos (clone com `--no-hardlinks` da branch em `3b14ef6`, `origin/main` = `4eb0e13` buscada como ref local):

```
git merge --no-commit --no-ff mainatual
Auto-merging docs/design/figma.md
CONFLICT (content): Merge conflict in docs/design/figma.md
Automatic merge failed; fix conflicts and then commit the result.
```

- **Um único hunk** (linhas 822 a 849): os dois lados acrescentaram texto ao fim do arquivo. A branch trouxe as rodadas 10 e 11 da F45; a `main` trouxe as seções **F27** e **F28**, que não existem na branch.
- **Resolução:** manter os dois lados, sem reescrever nenhum. Removi só os três marcadores (`<<<<<<< HEAD`, `=======`, `>>>>>>> mainatual`). Ordem final: rodada 10, rodada 11 (branch), F27, F28 (main). Cada um é um parágrafo independente; nenhum perde conteúdo.
- **Conferência do resultado:** 0 marcadores de conflito; os títulos `#### F45 rodada 10` (linha 822), `#### F45 rodada 11` (832), `### F27` (840) e `### F28` (844) presentes; **0 CPFs** (padrão com 11 dígitos, com e sem pontuação) em todo o arquivo.
- **VG-14 / linha 792:** o merge a trata sozinho. Só a branch alterou essa linha, então o git leva a versão da branch, que traz `[CPF fictício com dígito válido, valor omitido]`. O conflito não a envolve, e a `main` não a reintroduz.
- **Limite do que provei:** só resolvi `figma.md`. Não provei que o resto do merge (68 outros arquivos) compila ou testa; isso é do CRIVO (D-PO-14: repetir o `verify` no resultado). Não commitei o merge.

Quando a pessoa autorizar, a resolução é: `git merge origin/main`, abrir `docs/design/figma.md`, apagar as 3 linhas de marcador, `git add` e `git commit`.

## 4. Posição consolidada sobre a tarefa 7 (acessibilidade e quatro estados)

Nada mudou desde a rodada 11; resumo para o relatório, com a fonte de cada afirmação.

| Tema | Situação | Fonte |
|---|---|---|
| Quatro estados × 7 telas | 13 pares Figma × app (captura iOS 402 × 874); 24 frames por leitura de código; 4 lacunas de design sem frame (leitura de editar cliente e editar veículo; "preenchido" de criar cliente e criar veículo) mais detalhe do cliente sem veículos | `F45-paridade-fechamento-rodada-11.md`, seção 2 |
| Erro com "tentar novamente" | presente no L5, D3 e V4 (pares) | mesmo documento |
| Contraste (tokens) | todos os pares de texto passam AA (menor: `#B5453D` 13 pt sobre `#F7F5F2` = 4,97:1); **borda do Endereço `#E2DEDA` = 1,34:1 reprova 1.4.11 no Figma** (R10-01; o app usa `#8C8780`) | `F45-checklist-figma-f26-rodada-10.md`, seção 5. Calculado sobre os valores dos tokens, **não** medido no app renderizado |
| Nome acessível de campo obrigatório e erro anunciado | divergência N-03 / N-04 (asterisco lido pelo leitor; nome sem "obrigatório") | rodada 11, seção 3.2; card F-APP-1 |
| Alvo de toque | 48 no app (por `hitSlop`), 44 anotado no Figma; caixa visível 36 nos dois | rodada 11 e R10-04 |
| Leitor de tela, teclado externo, anel de foco do cabeçalho (N-05), 360 × 740 e contraste renderizado | **não feitos**: sem aparelho, sem Android, sem simulador 360 × 740 | F-APP-4, prazo 2026-12-09 |

Não posso declarar o critério 7 cumprido: o que se anunciaria no VoiceOver ou TalkBack é **esperado pelo código**, não ouvido.

## 5. Divergências reais (resumo; detalhe e tokens na rodada 11, seção 3.2)

N-01 (ícone e corpo 13 da mensagem de erro), N-03 e N-04 (asterisco e nome acessível), DIV-6 (histórico vazio do veículo centralizado), DIV-8 (passo entre campos 80 × 84, hipótese não validada), D-R11-5 (aviso de sucesso em Medium 14 e vão 10), D-R11-6 (largura 332 × 328; provável erro do Figma), N-06 invertido (o Figma deve ganhar o X do aviso). Todas com card (F-APP-1, F-APP-3, F-APP-15, card do aviso) e nenhuma pequena pela definição da F45 (limite de 5 usado).

## 6. Decisões de design que ficam com o PO (prazo 2026-12-02, D-PO-17)

Aprovação da F26; N-02, N-07, PA-04, PA-05, PA-06; DIV-2 a DIV-5 e DIV-9; R10-01 a R10-04; **N-01** (token `typography.fieldError` novo ou `caption` de 12 para 13). Recomendação de design para N-01: token novo `fieldError`, porque subir `caption` altera todos os outros usos sem passar pelo Figma.

## 7. Não consegui

- Ler comentários e status de aprovação da F26 (`get_comments` negado).
- Carregar a instrução `figma-use` (sem `get_figma_skill` nesta sessão); por isso usei `use_figma` só para leitura.
- Capturas do app em 360 × 740, leitor de tela e teclado externo (sem aparelho).
- Reabrir os 13 pares e os 24 frames: confiei na leitura das rodadas 10 e 11 e conferi só a seção, as camadas de foco e o L5.
