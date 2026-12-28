# F43: capturas do app

Plataforma: iOS 26.5, simulador iPhone 17, Expo Go 54, API real local com dados fictícios,
imagens reduzidas a 440 px de largura. Código: commit `6110f14`. Android não verificado.

| Tela | Carregando | Vazio | Erro | Sucesso |
| --- | --- | --- | --- | --- |
| Parcelas | parcelas-carregando.png | parcelas-vazio.png | parcelas-erro.png | parcelas-sucesso.png |
| Pagamento | pagamento-carregando.png | não se aplica | pagamento-erro.png | parcelas-pagamento-registrado.png |
| Lançamentos | lancamentos-carregando.png | lancamentos-vazio.png | lancamentos-erro.png | lancamentos-sucesso.png |
| Novo lançamento | manual-carregando.png | manual-vazio.png | manual-erro.png | lancamentos-registrado.png |
| Detalhe | detalhe-carregando.png | detalhe-nao-encontrado.png | detalhe-erro.png | detalhe-pagamento.png, detalhe-manual.png |

Outros estados:

- Parcelas: parcelas-pagas.png.
- Pagamento: pagamento-formulario.png, pagamento-preenchido.png, pagamento-validacao.png,
  pagamento-acima-do-saldo.png, pagamento-quitada.png.
- Lançamentos: lancamentos-periodo.png, lancamentos-periodo-invalido.png,
  lancamentos-data-incompleta.png, lancamentos-filtro-entrada.png,
  lancamentos-troca-carregando.png, lancamentos-troca-erro.png.
- Novo lançamento: manual-preenchido.png, manual-validacao.png, manual-descricao-longa.png.

Carregando, erro e vazio foram provocados por um proxy local entre o app e a API (atraso,
conexão derrubada e página sem itens). As telas foram abertas e preenchidas por um atalho
temporário (login, rota direta, valores e envio), revertido e não versionado. Por isso, as
capturas não provam toque, digitação nem ordem de foco.

A comparação quadro a quadro com o Figma está em `docs/design/F43-comparacao-f29.md`.
