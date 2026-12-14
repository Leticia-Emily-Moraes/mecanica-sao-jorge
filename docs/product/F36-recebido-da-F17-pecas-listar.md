# F36 — Recebido da F17 (F05d): lista de peças com busca e alerta de estoque mínimo

- Autora: BUSSOLA (Product Owner) · Data: 2026-11-26 · Origem: tarefa 10 do card F17 e revisão humana de 24/11
- Estado: **repasse de contrato e de critérios de tela. O card da F36 não foi editado**: features das Sprints 02 a 05 são refinadas pela pessoa. Este arquivo evita que os pontos de tela fiquem sem dono quando a F17 fechar só com a API.
- A F36 depende da F17 (endpoint), da F27 (protótipo, hoje "Pronta" no quadro) e da F40 (componentes). **Não abri o Figma**; qualquer referência a frame é do protótipo da F27 e precisa ser conferida lá.
- Fonte do contrato: `docs/architecture/arquitetura-backend.md`, seção "Contrato: `GET /api/v1/pecas`" (ADR-034, 035, 036 e 040, todos ainda `proposto`).

## 1. Contrato que a tela consome

`GET /api/v1/pecas?q=<termo>&page=<n>&size=<n>` com `Authorization: Bearer <token>`.

| Campo da resposta | Tipo | Observação para a tela |
|---|---|---|
| `itens[].id` | inteiro | chave da lista |
| `itens[].nome` | texto | pode vir `Peca sem nome #<id>` em linha legada; exibir como está |
| `itens[].codigo` | texto | busca também por ele |
| `itens[].precoVenda` | decimal | formatar com `Intl` (R$ 1.234,50); não há custo |
| `itens[].quantidadeEstoque` | inteiro | |
| `itens[].estoqueMinimo` | inteiro | |
| `itens[].estoqueBaixo` | booleano | **vem pronto**; a tela não recalcula |
| `pagina`, `tamanho`, `totalItens`, `totalPaginas` | inteiros | **não existe** `content`, `totalElements` nem campo "tem próxima" |

- **Próxima página** deriva-se de `pagina + 1 < totalPaginas`.
- **Ordem** fixa: nome e depois id. A tela não reordena.
- **Peça inativa** aparece na lista; a resposta não traz `ativo`.
- **Erros** (`timestamp`, `status`, `erro`, `mensagem`, `path`): 400 `Parametro invalido: <parametro>` (nunca repete o valor), 401 `Nao autenticado`, 500 `Erro interno inesperado`. Mensagem da API é para log do desenvolvedor, não para o usuário: o texto de tela vem das chaves i18n.
- **Limites**: `size` de 1 a 100 (padrão 20), `page` base 0, `q` até 100 caracteres. A tela limita o campo a 100 caracteres para nunca provocar o 400 por `q`.

## 2. Critérios de tela que saíram da F17

### R1. Indicador de estoque baixo
- Texto "Estoque baixo" no item, **não só cor ou ícone**; o leitor de tela lê o texto.
- Mostrar também quantidade e mínimo em texto (ex.: "5 em estoque, mínimo 5") para a pessoa entender por que o alerta está ligado.
- Cor do indicador com contraste mínimo 4,5:1 sobre o fundo do card, pelos tokens do design system (nada de valor fixo no componente).

### R2. Estados (os quatro, nos dois lados: Figma e código)
- **Vazio sem cadastro** (`totalItens` 0 e sem termo): mensagem própria, sem botão "limpar busca". Se a F14 estiver pronta, oferece "Cadastrar peça"; senão, só a mensagem.
- **Vazio por busca** (`totalItens` 0 com termo): mensagem diferente, com ação "Limpar busca". **Não tratar como erro.**
- **Carregando**: nome acessível "Carregando peças"; sem piscar em resposta rápida.
- **Erro**: mensagem anunciada por leitor de tela e botão "Tentar novamente". 401 chama `tratarSessaoExpirada`; 400 de `q`, `page` ou `size` é defeito do app, vira erro geral sem eco do valor; 500 e rede caída mantêm o termo digitado.

### R3. Campo de busca
- Rótulo visível associado ao campo (não só placeholder), foco visível, teclado com ação "buscar", limite de 100 caracteres.
- Busca após pausa (referência: 400 ms do ADR-031, a confirmar com o ESQUADRO) com cancelamento da chamada anterior.
- **Região live** (`aria-live` / equivalente do RN) anunciando a quantidade de resultados ou "nenhuma peça encontrada" quando a busca termina.
- O termo digitado fica **só na memória da tela**; não vai para `AsyncStorage`, cache de arquivo, parâmetro de rota nem log.

### R4. Paginação na tela
- Carregar a página seguinte ao chegar ao fim da lista enquanto `pagina + 1 < totalPaginas`; sem repetir item já mostrado (a API garante ordem estável por id).
- Falha ao carregar a página seguinte não apaga as já mostradas: erro no rodapé com "Tentar novamente".
- Mudou o termo: volta para a página 0.

### R5. i18n e formatação
- Todo texto por chave `catalogo.pecas.*` (rótulos, estados, "Estoque baixo", erros, anúncio de resultados).
- Preço por `Intl.NumberFormat` conforme a localidade (R$ 1.234,50); quantidades com `Intl`.

### R6. Estrutura e paridade (briefing)
- Item da lista, indicador, campo de busca e estados são componentes reutilizáveis e com teste de componente; a tela só compõe. Chamada à API e token ficam no serviço e no hook, como em Clientes e Veículos.
- Paridade com o frame aprovado da F27: captura do Figma lado a lado com a do app, quatro estados, anexadas à entrega.

## 3. Cenários-guia (a escrever por completo no refinamento da F36)

```gherkin
Cenário: F36-a peça com estoque baixo mostra texto, não só cor
  Dado uma peça com estoqueBaixo true
  Quando a lista é exibida
  Então o item mostra o texto "Estoque baixo"
  E o leitor de tela lê o texto no nome acessível do item

Cenário: F36-b busca sem resultado não é erro
  Dado peças cadastradas e o termo "zzzz"
  Quando a busca termina com totalItens 0
  Então a tela mostra o estado "vazio por busca" com a ação "Limpar busca"
  E a região live anuncia que nenhuma peça foi encontrada

Cenário: F36-c falha de rede preserva o termo
  Dado o termo "filtro" digitado
  Quando a chamada falha por rede ou 500
  Então a tela mostra o erro com "Tentar novamente"
  E o termo continua no campo
```

## 4. O que muda para a F36 se a dúvida D3 do PRD da F17 mudar

Se a oficina responder que **mínimo 0 significa "sem controle de reposição"**, a API passa a devolver `estoqueBaixo: false` para mínimo 0. A tela não muda de código (ela só lê a flag), mas o texto de R1 ("5 em estoque, mínimo 5") fica estranho com mínimo 0: a F36 deve exibir "sem mínimo definido" nesse caso. Resposta ainda **não obtida**; não implementar esse texto antes.
