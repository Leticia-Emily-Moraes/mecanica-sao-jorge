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
