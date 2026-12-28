# F43: roteiro de teste em aparelho (VoiceOver e teclado externo)

Ainda não executado: o VoiceOver não roda no simulador. Os critérios 3, 18, 19 e 23 ficam
parciais até uma pessoa executar este roteiro em um iPhone.

## Preparação

- API local com dados fictícios e o app no Expo Go, na mesma rede do iPhone.
- Uma parcela atrasada, uma pendente e pelo menos um lançamento manual e um automático.
- VoiceOver em Ajustes > Acessibilidade > VoiceOver. Teclado: parear um Bluetooth e ativar
  Acessibilidade > Teclados > Acesso Total ao Teclado.
- Gravar a tela com áudio (Central de Controle) e anexar em `docs/design/F43-capturas-app/`
  ou no PR, sem nome, telefone ou valor real.

## VoiceOver

| # | Passos | Esperado | Critério | Resultado |
|---|---|---|---|---|
| 1 | Início, deslizar até a parcela atrasada | lê "Atrasada" | 3 | |
| 2 | Financeiro > Parcelas, deslizar até a mesma parcela | lê "Atrasada" como texto, não só o ícone | 3 | |
| 3 | Trocar o filtro de status | anuncia "Carregando parcelas…" e depois o resultado | 18 | |
| 4 | Lançamentos: trocar o tipo e aplicar um período | anuncia "Carregando lançamentos…" e depois o resultado | 18 | |
| 5 | Abrir Parcelas e Lançamentos sem nenhum dado | anuncia o vazio na carga inicial | 17, 18 | |
| 6 | Ligar o Modo Avião e trocar o filtro | anuncia o erro; "Tentar novamente" é alcançável | 19 | |
| 7 | Confirmar pagamento sem forma, sem valor e sem data | anuncia cada erro; o foco vai ao primeiro campo inválido | 23 | |
| 8 | Salvar lançamento vazio | anuncia os quatro erros; o foco vai ao tipo | 16, 23 | |
| 9 | Salvar lançamento sem rede | anuncia a falha, no topo do formulário; dados mantidos | 19 | |
| 10 | Percorrer o formulário de lançamento | ordem: voltar, Entrada, Saída, Valor, Descrição, Data, Salvar, Cancelar | 23 | |

## Teclado externo

| # | Passos | Esperado | Critério | Resultado |
|---|---|---|---|---|
| 11 | Tab por Parcelas, pagamento, Lançamentos e novo lançamento | todo controle recebe foco visível, em ordem lógica, sem armadilha | 23 | |
| 12 | Espaço ou Enter em filtro, cartão e botão | aciona o mesmo que o toque | 23 | |

## Registro

Aparelho, versão do iOS, data e quem executou:
