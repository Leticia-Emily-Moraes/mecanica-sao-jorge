# F46 a F54: fluxo de features do Menu principal (Início)

Data: 2026-12-23. Referência: Figma `FPdB8RymAnN81pbKfizdzE`, frame `276:4987` "Início — Menu principal".
Estado: decisões fechadas com a pessoa. Numeração alinhada ao card da F46 em 2026-12-25 (API F48 e F52; telas F47, F53 e F54). O card não diz qual API é a F52: supus o resumo das parcelas. O nome deste arquivo não mudou.

## O que o frame pede e o que já existe

| Parte do frame | Hoje no projeto | Feature |
|---|---|---|
| Tab bar com 5 itens, Início selecionado | 4 itens, só Clientes navega; `/inicio` sem aba própria | F47 |
| Garagem: 3 vagas, ocupada ou livre, com veículo e placa | Nenhuma tabela, endpoint ou tela de vaga | F46, F48, F53 |
| Resumo: total a receber, em atraso e quantidade | F07 lista parcelas, sem totais | F52, F54 |
| Lista de parcelas em aberto | F07 (bloqueada) já prevê os campos | F54 |
| Estados vazio, carregando e erro; fluxo de ocupar e liberar vaga | Só o estado preenchido foi desenhado | F46 |

## Ordem

```mermaid
flowchart LR
  F33[F33 Tab bar - feita] --> F47[F47 Aba Início]
  F04[F04 Veículos - feita] --> F48[F48 API de vagas]
  F46[F46 Protótipo do Início] --> F53[F53 Front Garagem]
  F47 --> F53
  F48 --> F53
  F07[F07 API de parcelas] --> F52[F52 API de resumo]
  F46 --> F54[F54 Front Pagamentos]
  F47 --> F54
  F52 --> F54
```

- Podem começar já, em paralelo: F46, F47 e F48.
- F53 fecha a Garagem sem esperar Ordens de Serviço nem Financeiro.
- F52 e F54 esperam a F07, que depende da geração de parcelas (F21).

## Decisões da pessoa (fechadas em 2026-12-23)

- D1. **A vaga guarda o veículo, não a OS.** O frame mostra só veículo e placa, o carro pode chegar antes da OS, e a F18 permite mais de uma OS aberta para o mesmo carro. Consequência: a vaga é liberada à mão, não quando a OS vira ENTREGUE.
- D2. **São 3 vagas fixas**, criadas na migration, sem tela de cadastro.
- D3. **A tela Início entra no escopo; gráficos e indicadores de faturamento continuam fora.** Falta alterar o texto de escopo da operação no painel:
  - Dentro do escopo, acrescentar: "Tela Início com ocupação da garagem (3 vagas) e pagamentos pendentes".
  - Fora do escopo, trocar "Dashboard com indicadores e gráfico de faturamento" por "Indicadores e gráfico de faturamento".
- D4. **Parcelas do vencimento mais antigo para o mais novo**, como a F07 já devolve. O frame mostra 05/11, 12/12, 20/11 e 15/11 e é corrigido na F46 para 05/11, 15/11, 20/11 e 12/12.
- D5. **O Início mostra todas as parcelas em aberto.** A F07 devolve 20 por página (teto de 100), então a lista carrega as páginas seguintes conforme a pessoa rola.

---

## F46 - Protótipo do Início: estados e fluxo de vagas

Escopo: Design / UX. Sprint 04. Prioridade: P1. Depende de: F00, F34.

### História
Como atendente da oficina, quero ver o Início desenhado em todas as situações, para aprovar a tela antes de o código começar.

### Dentro do escopo
- Partir do frame `276:4987` e desenhar, para Garagem e Pagamentos separadamente: carregando, vazio e erro.
- Fluxo de ocupar vaga: tocar na vaga livre, escolher cliente (reaproveitar o frame C01), escolher veículo, confirmar.
- Fluxo de liberar vaga: tocar na vaga ocupada, confirmar em diálogo.
- Corrigir a ordem das parcelas (D4) e desenhar a lista longa (D5): carregando a próxima página e erro ao carregá-la.
- Tab bar de 5 itens: selecionado, foco e indisponível.

### Fora do escopo
- Gráficos, faturamento e indicadores. Telas de Ordens e Financeiro (F28, F29).
- Código do app (F47, F53, F54) e API (F48, F52).
- Cadastrar cliente de dentro do fluxo de vaga.
- Desenhar o cadastro de veículo (a tela já existe, F35) e implementar o retorno dele à escolha de veículo (F53). Na F46, o cliente sem veículo só aponta para esse cadastro.

### Critérios de aceite
- US-INI-PROT-01 Cenário estados: Dado o protótipo, Quando percorro Garagem e Pagamentos, Então cada seção tem preenchido, vazio, carregando e erro, e o erro de uma não esconde a outra.
- US-INI-PROT-02 Cenário ocupar e liberar: Dado o modo Present, Quando toco numa vaga livre e depois numa ocupada, Então percorro os dois fluxos até o fim, com saída de cancelar em cada passo.
- US-INI-PROT-03 Cenário informação sem depender de cor: Dado qualquer status, Quando vejo a tela, Então Ocupada, Livre, Atrasado, Parcial e Pendente aparecem como texto.
- US-INI-PROT-04 Cenário contraste e toque: Dado os textos e controles, Quando meço, Então o contraste atende WCAG AA e cada alvo tem ao menos 44x44pt.
- US-INI-PROT-05 Cenário lista de parcelas: Dado o frame preenchido, Quando leio a lista, Então os vencimentos vão do mais antigo ao mais novo, e há frames para carregar a próxima página e para o erro dela.
- US-INI-PROT-06 Cenário aprovação: Dado o protótipo pronto, Quando a pessoa aprova, Então `docs/design/figma.md` registra data, frames e versão nomeada.
- US-INI-PROT-07 Cenário cliente sem veículo: Dado um cliente sem veículo cadastrado, Quando o escolho ao ocupar uma vaga, Então vejo a explicação, posso tocar em "Adicionar veículo" para abrir o cadastro de veículo desse cliente ou voltar para escolher outro cliente, E não consigo confirmar.

### Tarefas
- [ ] Desenhar os estados das duas seções
- [ ] Desenhar os fluxos de ocupar e liberar vaga
- [ ] Corrigir a ordem das parcelas e desenhar a lista longa
- [ ] Desenhar os estados da tab bar de 5 itens
- [ ] Ligar as interações e anotar a acessibilidade
- [ ] Registrar a aprovação em `docs/design/figma.md`

---

## F47 - Aba Início na tab bar

Escopo: Frontend. Sprint 04. Prioridade: P1. Depende de: F00, F33, F35, F41.

### História
Como atendente da oficina, quero uma aba Início no menu, para voltar à visão geral de qualquer lista com um toque.

### Dentro do escopo
- Quinto item, na primeira posição: Início, Ordens, Clientes, Catálogo, Financeiro.
- Início selecionado em `/inicio`, com o destaque e o ícone de casa do frame.
- Tipos, hook `use-menu-tabs`, componente `menu-tab-bar`, textos e testes atualizados de 4 para 5 itens.
- O conteúdo da tela continua o estado vazio atual até F53 e F54.

### Fora do escopo
- Habilitar Ordens, Catálogo e Financeiro: cada um é da sua feature (F42, F36, F43).

### Premissas
1. O gate de aprovação do ADR-056 (proposto) pede aqui só a barra de navegação do frame `276:4987` (nó `277:5053`), que já está desenhada. Não precisa esperar a F46, mas a aprovação da barra precisa estar registrada em `docs/design/figma.md`.

### Critérios de aceite
- US-INI-NAV-01 Cenário entrada: Dado um login válido ou a retomada com sessão, Quando o app abre, Então vejo o Início com 5 itens na ordem do frame e Início selecionado.
- US-INI-NAV-02 Cenário troca de aba: Dado que estou em Clientes, Quando toco em Início, Então abro `/inicio` e só o Início fica selecionado.
- US-INI-NAV-03 Cenário módulos indisponíveis: Dado um módulo ainda não entregue, Quando toco no item, Então nada navega e o leitor de tela o anuncia como indisponível.
- US-INI-NAV-04 Cenário telas internas: Dado um detalhe, formulário ou o Perfil, Quando a tela abre, Então a tab bar não aparece, como hoje.
- US-INI-NAV-05 Cenário sem sessão: Dado nenhum token válido, Quando abro `/inicio` por deep link, Então vou para o login.
- US-INI-NAV-06 Cenário acessibilidade e tela estreita: Dado uma largura de 320pt e fonte ampliada, Quando vejo a barra, Então os 5 rótulos continuam legíveis, com alvo de ao menos 44x44pt, papel de aba e foco visível.

### Tarefas
- [ ] Incluir `inicio` em `MenuTabKey` e em `use-menu-tabs`
- [ ] Incluir o item em `menu-tab-bar` com ícone de casa e destaque
- [ ] Criar as chaves i18n `menu.tabbar.inicio.*`
- [ ] Atualizar os testes que fixam 4 itens e nenhum selecionado, inclusive `menu-routing.test.tsx`
- [ ] Conferir a paridade com o frame e rodar lint, tipos e a suíte

---

## F48 - API de vagas da garagem

Escopo: Backend. Sprint 04. Prioridade: P1. Depende de: F00, F04.

### História
Como atendente da oficina, quero registrar qual carro está em cada vaga, para saber na hora se cabe mais um.

### Dentro do escopo
- Migration nova com a tabela `vagas`: número único e `veiculo_id` opcional, único e com chave estrangeira. Três vagas criadas livres (D2). Conferir o número da versão no rebase; a última hoje é a V14.
- `GET /api/v1/vagas`: todas as vagas por número, com o veículo (id, modelo, placa) ou nulo.
- `PUT /api/v1/vagas/{id}/ocupacao` com `{"veiculoId": n}`: ocupa a vaga.
- `DELETE /api/v1/vagas/{id}/ocupacao`: libera a vaga.
- Regra no service e unicidade garantida também pelo banco.
- Pendência vinda da F46 (decidir antes de implementar): o protótipo mostra o tempo na vaga, então o GET precisa devolver o início da ocupação (ex.: `ocupadaDesde`), guardado só enquanto a vaga está ocupada e apagado ao liberar.

### Fora do escopo
- Cadastro de vagas, histórico de ocupação, reserva e agenda. Liberação automática pela OS.

### Dados pessoais (LGPD)
A placa identifica indiretamente o cliente. A resposta não traz nome, CPF nem telefone, e o log registra só ids. A feature guarda apenas a ocupação atual.

### Critérios de aceite
- US-VAGA-01 Cenário listar: Dado as vagas 01 e 03 ocupadas, Quando chamo GET /api/v1/vagas, Então recebo 200 com 3 vagas por número e a vaga 02 com veículo nulo.
- US-VAGA-02 Cenário ocupar: Dado uma vaga livre e um veículo existente, Quando chamo o PUT, Então recebo 200 com a vaga ocupada por ele.
- US-VAGA-03 Cenário vaga já ocupada: Dado uma vaga com outro veículo, Quando chamo o PUT, Então recebo 409 e a ocupação não muda.
- US-VAGA-04 Cenário veículo em outra vaga: Dado um veículo na vaga 01, Quando tento ocupar a 02 com ele, Então recebo 409 e nada muda.
- US-VAGA-05 Cenário repetição: Dado um veículo já nesta vaga, Quando repito o mesmo PUT, Então recebo 200 sem mudança.
- US-VAGA-06 Cenário liberar: Dado uma vaga ocupada ou já livre, Quando chamo o DELETE, Então recebo 204 e a vaga fica livre.
- US-VAGA-07 Cenário inexistente ou inválido: Dado vaga ou veículo inexistente, Quando chamo o PUT, Então recebo 404; com `veiculoId` ausente ou de tipo errado, recebo 400.
- US-VAGA-08 Cenário corrida: Dado duas chamadas simultâneas para a mesma vaga com veículos diferentes, Quando ambas terminam, Então uma recebe 200, a outra 409, e nenhuma recebe 500.
- US-VAGA-09 Cenário sem autenticação: Dado nenhum token, Quando chamo qualquer endpoint, Então recebo 401.

### Tarefas
- [ ] Registrar em ADR a decisão D1 (vaga guarda o veículo)
- [ ] Criar migration, entidade, repository, DTOs, mapper, service e controller
- [ ] Traduzir a violação de unicidade em 409
- [ ] Documentar no springdoc e em `docs/api/vagas.md`
- [ ] Incluir a tabela no inventário `docs/security/lgpd-registro-dados-pessoais.md`
- [ ] Testes de unidade e de integração com Testcontainers, incluindo a corrida

---

## F52 - API de resumo das parcelas em aberto

Escopo: Backend. Sprint 05. Prioridade: P1. Depende de: F00, F07.

### História
Como responsável pela oficina, quero o total a receber e o total em atraso já calculados, para não somar parcela por parcela.

### Dentro do escopo
- `GET /api/v1/parcelas/resumo`: `totalAReceber`, `totalEmAtraso` e `quantidadeEmAberto`.
- Soma dos saldos, não dos valores previstos. O atraso faz parte do total, como diz o texto do frame.
- Reaproveitar a regra de status e o relógio da F07, sem segunda implementação.

### Fora do escopo
- Faturamento, lucro, gráficos e filtro por período.

### Critérios de aceite
- US-RES-01 Cenário totais do frame: Dado saldos em aberto de 920,00 atrasado, 190,00, 600,00 e 1.480,00, Quando chamo o resumo, Então recebo total 3190.00, em atraso 920.00 e quantidade 4.
- US-RES-02 Cenário pagamento parcial: Dado uma parcela de 300,00 com 100,00 pagos, Quando chamo o resumo, Então ela soma 200,00.
- US-RES-03 Cenário parcial vencida: Dado uma parcela vencida com saldo de 200,00, Quando chamo o resumo, Então os 200,00 entram no total e no atraso.
- US-RES-04 Cenário pagas: Dado só parcelas pagas, inclusive com valor acima do previsto, Quando chamo o resumo, Então recebo zeros, nunca nulo nem negativo.
- US-RES-05 Cenário coerência com a lista: Dado qualquer conjunto de parcelas, Quando comparo com a lista padrão da F07, Então a quantidade é igual ao `totalElements` e o total é igual à soma dos saldos de todas as páginas.
- US-RES-06 Cenário sem autenticação: Dado nenhum token, Quando chamo o resumo, Então recebo 401.

### Tarefas
- [ ] Criar a consulta agregada, o DTO, o service e o endpoint
- [ ] Garantir que `/parcelas/resumo` não colida com rotas de `/parcelas/{id}`
- [ ] Documentar no springdoc e em `docs/api`
- [ ] Testes de unidade e de integração, incluindo a coerência com a F07

---

## F53 - Início: seção Garagem

Escopo: Frontend. Sprint 04. Prioridade: P1. Depende de: F00, F35, F40, F46, F47, F48.

### História
Como atendente da oficina, quero ver as vagas ao abrir o app e ocupar ou liberar uma delas, para receber o próximo carro sem ir ao pátio conferir.

### Dentro do escopo
- Título, indicador "2 de 3 ocupadas", barra de ocupação e cartões das vagas.
- Ocupar: buscar o cliente e escolher o veículo com os endpoints de clientes e veículos já existentes.
- Liberar com confirmação.
- Cliente sem veículo: "Adicionar veículo" abre `/clientes/[clienteId]/veiculos/novo` (F35). Ao salvar, volta à escolha de veículo do mesmo cliente e vaga, sem selecionar nem confirmar sozinho (hoje a tela volta ao detalhe do cliente).
- A seção substitui o estado vazio atual do Início e atualiza ao voltar para a tela.
- No `409`, o app relê `GET /api/v1/vagas`: se o veículo estiver em outra vaga, mostra em qual; se a vaga escolhida estiver com outro veículo, mostra o conflito (F46).

### Fora do escopo
- Pagamentos (F54). Cadastro de cliente dentro do fluxo. Campos e validação do cadastro de veículo (F35): aqui muda só para onde ele volta.

### Critérios de aceite
- US-INI-GAR-01 Cenário vagas reais: Dado 2 vagas ocupadas de 3, Quando abro o Início, Então vejo "2 de 3 ocupadas", modelo e placa nas ocupadas e "Livre" na livre, vindos da API.
- US-INI-GAR-02 Cenário ocupar: Dado uma vaga livre, Quando escolho cliente e veículo e confirmo, Então a vaga aparece ocupada, o contador muda e o sucesso é anunciado.
- US-INI-GAR-03 Cenário liberar: Dado uma vaga ocupada, Quando confirmo a liberação, Então ela fica livre; se cancelo, nada muda.
- US-INI-GAR-04 Cenário conflito: Dado que a API responde 409, Quando tento ocupar, Então vejo o motivo, distinto de erro de conexão, e a lista é atualizada.
- US-INI-GAR-05 Cenário cliente sem veículo: Dado um cliente sem veículo, Quando o escolho, Então vejo que não há veículo para ocupar a vaga, posso adicionar um (e, ao salvar, volto à escolha de veículo desse cliente) ou escolher outro cliente, E não consigo confirmar.
- US-INI-GAR-06 Cenário carregando e erro: Dado a API lenta ou fora do ar, Quando abro o Início, Então vejo o carregamento ou o erro com tentar novamente só nesta seção.
- US-INI-GAR-07 Cenário envio duplo: Dado uma ocupação em envio, Quando toco de novo, Então a API recebe uma única requisição.
- US-INI-GAR-08 Cenário acessibilidade: Dado um leitor de tela, Quando percorro a seção, Então cada vaga é lida com número, situação e veículo, e a barra de ocupação não repete a informação.
- US-INI-GAR-09 Cenário paridade: Dado os frames aprovados da F46, Quando comparo com o app, Então a tela bate ou a divergência fica registrada com motivo.

### Tarefas
- [ ] Criar tipos, serviço e hook de vagas
- [ ] Criar cartão de vaga, indicador e barra de ocupação com os tokens existentes
- [ ] Criar os fluxos de ocupar e liberar
- [ ] Criar as chaves i18n `inicio.garagem.*`
- [ ] Testes de serviço, hook, componentes e fluxo contra a API real
- [ ] Conferir a paridade e a acessibilidade

---

## F54 - Início: seção Pagamentos pendentes

Escopo: Frontend. Sprint 05. Prioridade: P1. Depende de: F00, F07, F40, F46, F47, F52.

### História
Como responsável pela oficina, quero ver ao abrir o app quanto falta receber e quem está atrasado, para cobrar no dia certo.

### Dentro do escopo
- Cartão com total a receber e em atraso, vindos do resumo (F52).
- Lista de parcelas em aberto (F07) com cliente, número da OS, parcela quando houver mais de uma, vencimento, saldo e status.
- Todas as parcelas em aberto, com carregamento da próxima página ao rolar (D5).

### Fora do escopo
- Registrar pagamento e abrir a parcela: ficam na F43. Aqui as linhas não têm ação de toque.
- Somar valores ou calcular status no app.

### Dados pessoais (LGPD)
A tela mostra nome do cliente e valor devido logo na abertura do app. Exibir só o nome, sem telefone nem CPF; não gravar no aparelho nem em log.

### Critérios de aceite
- US-INI-PAG-01 Cenário resumo: Dado parcelas em aberto, Quando abro o Início, Então total, atraso e quantidade são os devolvidos pela API, em reais no formato pt-BR.
- US-INI-PAG-02 Cenário lista: Dado parcelas em aberto, Quando vejo a lista, Então o vencimento mais antigo vem primeiro, na ordem da API, e cada linha mostra o saldo, não o valor original.
- US-INI-PAG-03 Cenário parcela única ou parcelada: Dado uma parcela 1 de 1 e outra 2 de 2, Quando vejo a lista, Então só a segunda mostra "2/2".
- US-INI-PAG-04 Cenário status: Dado parcelas ATRASADO, PARCIAL e PENDENTE, Quando vejo a lista, Então cada status aparece em texto além da cor.
- US-INI-PAG-05 Cenário sem pendências: Dado nenhuma parcela em aberto, Quando abro o Início, Então vejo a mensagem de nada a receber, sem erro.
- US-INI-PAG-06 Cenário falha isolada: Dado que a API de parcelas falha e a de vagas responde, Quando abro o Início, Então a Garagem funciona e só Pagamentos mostra erro com tentar novamente.
- US-INI-PAG-07 Cenário atualização: Dado um pagamento registrado, Quando volto ao Início, Então resumo e lista refletem o novo saldo.
- US-INI-PAG-08 Cenário acessibilidade e paridade: Dado os frames aprovados da F46, Quando percorro com leitor de tela e comparo, Então cada linha é lida como uma frase completa e a tela bate com o frame.
- US-INI-PAG-09 Cenário lista completa: Dado 45 parcelas em aberto, Quando rolo o Início até o fim, Então vejo as 45, sem repetir nem pular nenhuma, e a quantidade do título é 45 desde o começo.
- US-INI-PAG-10 Cenário erro na próxima página: Dado que a página seguinte falha, Quando chego ao fim da lista, Então as parcelas já carregadas continuam na tela e vejo a opção de tentar novamente.

### Tarefas
- [ ] Criar tipos, serviço e hook de parcelas e resumo, para a F43 reaproveitar
- [ ] Criar cartão de resumo e linha de parcela
- [ ] Fazer do Início uma única lista virtualizada, com Garagem e resumo no cabeçalho, sem lista rolável dentro de outra
- [ ] Criar as chaves i18n `inicio.pagamentos.*`
- [ ] Testes de serviço, hook, componentes e fluxo contra a API real
- [ ] Conferir a paridade e a acessibilidade

---

## Ajustes em features que já existem

- F43: reaproveitar o serviço de parcelas da F54 e acrescentar o toque que leva do Início à parcela.
- F22: quando existir pagamento cancelado, o resumo da F52 também precisa ignorá-lo.
- F36, F42 e F43: habilitam o próprio item na barra, que passa a ter 5 posições.
- `docs/product/ux-ui-mapeamento.md`, seção 1: trocar as 4 abas por 5 quando a F47 entrar.
