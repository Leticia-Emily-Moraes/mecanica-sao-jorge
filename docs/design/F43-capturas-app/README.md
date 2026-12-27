# F43: capturas do app

Plataforma: iOS 26.5, simulador iPhone 17 Pro Max, Expo Go, API real local com dados
fictícios, imagens reduzidas a 440 px de largura. Android não verificado.

| Tela | Carregando | Vazio | Erro | Sucesso |
| --- | --- | --- | --- | --- |
| Parcelas | parcelas-carregando.png | parcelas-vazio.png | parcelas-erro.png | parcelas-sucesso.png |
| Pagamento | pagamento-carregando.png | não se aplica | pagamento-erro.png | pagamento-formulario.png |
| Lançamentos | lancamentos-carregando.png | lancamentos-vazio.png | lancamentos-erro.png | lancamentos-sucesso.png |
| Detalhe | detalhe-carregando.png | detalhe-nao-encontrado.png | detalhe-erro.png | detalhe-pagamento.png, detalhe-manual.png |

Carregando, erro e vazio foram provocados por um proxy local entre o app e a API (atraso,
conexão derrubada e página sem itens). As telas foram abertas por um atalho temporário de
navegação (login, rota direta e envio do pagamento), revertido antes do commit.

Os quadros do Figma estão em `docs/design/f43-capturas/`. A comparação quadro a quadro
ao lado de cada captura não foi feita.
