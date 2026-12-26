# F54: conferência de paridade e acessibilidade

Autoria: ORLA, 25/12/2026.

Onde foi visto: simulador iPhone 17e, iOS 26.5, Expo Go, com API simulada e dados fictícios. Nada
foi conferido contra a API real, em aparelho físico ou em Android. Referência: frames da F46.

## Capturas

Em cada par, o frame fica à esquerda e o app à direita.

| Estado | Captura | Resultado |
|---|---|---|
| A4 (Garagem com erro, pagamentos preenchidos) | [a4-lista.png](f54-capturas/a4-lista.png) | confere, com as diferenças 1 e 2 |
| A5 carregando | [a5-a7-carregando-erro.png](f54-capturas/a5-a7-carregando-erro.png) | confere |
| A6 vazio | [a6-vazio.png](f54-capturas/a6-vazio.png) | seção confere (a Garagem da captura está em erro) |
| A7 erro | [a5-a7-carregando-erro.png](f54-capturas/a5-a7-carregando-erro.png) | confere |
| L2 carregando mais | [l2-l3-l4-lista-longa.png](f54-capturas/l2-l3-l4-lista-longa.png) | confere |
| L3 erro na próxima | [l2-l3-l4-lista-longa.png](f54-capturas/l2-l3-l4-lista-longa.png) | diferença 3 |
| L4 lista completa | [l2-l3-l4-lista-longa.png](f54-capturas/l2-l3-l4-lista-longa.png) | confere: 45 itens na lista |
| Fonte a 200% | [fonte-200.png](f54-capturas/fonte-200.png) | resumo e linha sem corte; diferença 4 |

Sem frame: o erro só do resumo foi visto no simulador, sem captura guardada. O erro só da lista e a
falha ao recarregar não foram vistos no simulador. A8, A9 e L1 não foram comparados.

A captura de 200% é anterior ao ajuste do rodapé: o rodapé não foi visto a 200%.

## Diferenças

| # | Diferença | Situação |
|---|---|---|
| 1 | Data com ano; o frame mostra só dia e mês | mantida, o critério PAG-02 pede o ano |
| 2 | Item selecionado e Financeiro esmaecido na barra | barra é da F47, decisão pendente |
| 3 | Botão do L3 sem preenchimento; no frame é branco | mantido o `Button` secundário do design system; ESQUADRO decide |
| 4 | A 200%, "Financeiro" passa para a segunda linha da barra, sem corte | barra é da F47 |

Corrigido nesta conferência: a frase do rodapé (L2 e L3) estava centralizada e passou à esquerda.

## Acessibilidade

Coberto por teste automatizado: rótulos falados, ausência de papel de botão nas linhas e anúncios
de carregamento, erro e recuperação. Os contrastes são os calculados na especificação (seção 8) e
não foram medidos de novo.

Não executado: VoiceOver, TalkBack, teclado externo, ordem de foco em execução, aparelho físico,
Android, largura de 320 pt e larguras de 768 e 1280. A tarefa 8 só fecha depois do leitor de tela.

## Revisão ESQUADRO (25/12)

iPhone 17e, iOS 26.5, simulador, Expo Go, API simulada e dados fictícios. Figma só leitura, sessão
`3f16e18f-cdbf-400f-86df-a143722e712e`.

### Visto nesta passagem

| Situação | Resultado | Captura |
|---|---|---|
| Erro só da lista | resumo e contagem "2 parcelas" ficam; cartão de erro com "Tentar novamente" | [erro-so-lista.png](f54-capturas/erro-so-lista.png) |
| Erro só do resumo | cartão de erro dos totais e lista com 2 linhas; nenhum total calculado no app | [erro-so-resumo.png](f54-capturas/erro-so-resumo.png) |
| Erro geral a 200% | cabeçalho, oficina e título sem corte; botão em 2 linhas. Os cartões de erro de pagamentos ficaram abaixo da dobra e não foram vistos | [erro-fonte-200.png](f54-capturas/erro-fonte-200.png) |

Os textos, tokens e medidas do cartão de resumo, da linha, do título e dos cartões de estado conferem
com o código. A seção não tem ícone no frame nem no app. O status aparece em texto e cor.

### Para a ORLA (código)

| # | Divergência | Ajuste esperado |
|---|---|---|
| E1 | Botão secundário transparente; o componente `174:3037` e o L3 têm fundo branco | em `components/ui/button/button.styles.ts`, `secondary.backgroundColor: color.surface.default`. Vale para todo botão secundário do app; conferir as telas que o usam. Resolve a diferença 3 |
| E2 | Rodapé do L3 (`376:10190`): lista → frase 12 e frase → botão 12; o app usa 10 e 8 | em `payments-list-footer.styles.ts`, `footer.marginTop: spacing.s12` e `footer.gap: spacing.s12` |

Observação, sem pedido na F54: a borda do secundário é 1,5 no design system e hairline no app.

Mantidas: data com ano (PAG-02), barra e quebra de "Financeiro" a 200% (F47).

### Não visto

Falha ao recarregar (sem toque no simulador), rodapé L3 nesta passagem e a 200%, A8, A9, L1,
VoiceOver, TalkBack, teclado externo, ordem de foco, aparelho físico, Android, 320 pt, 768 e 1280.
A tarefa 8 continua aberta.
