# F45: registro do PO, decisões e cards de correção (rodada 3)

Data: 2026-11-25. Autor: BUSSOLA (PO). Branch `docs/f45-revisao-sprint-02-rodada-2`.
Complementa `F45-relatorio-revisao-sprint-02.md` e `F45-relatorio-crivo-final.md`. Não os substitui.

Separo **verificado** (li o arquivo ou rodei o comando nesta etapa), **informado** (veio no texto da operação, sem eu ver o painel)
e **proposta** (depende de pessoa). Não vejo o painel, não tenho ferramenta do Figma e não rodei Maven, Jest nem leitor de tela nesta etapa.

## 1. Como cada ponto da revisão humana foi tratado

| Critério | Pedido | O que fiz | Estado |
|---|---|---|---|
| 1 | Nenhuma Aprovada; F26 não verificada | Linha da F26 reclassificada para **Não verificada** no relatório (seção 4). Nenhuma linha é Aprovada | Resolvido. Reabre quando a pessoa registrar a aprovação (seção 2) |
| 3 | Clone novo, `npm ci`, `f35-real-api` numa invocação | **Não feito.** Exige rodar suíte, API e MySQL. Fica com ORLA e CRIVO. As 3 invocações da ORLA seguem como limitação (LAC-01) | Aberto: ORLA, CRIVO |
| 4 | Colar o texto dos cards F03a, F03c, F03d, F35; indicar L-02 a L-08 | **Não feito e não posso fazer.** `git log --all --name-only -- 'docs/product/*'` não lista PRD de F03a, F03c, F03d nem F35. Não tenho o texto e não vou reconstruí-lo de memória. L-02 a L-08: não achei esses IDs em documento algum | Aberto: pessoa (H-5) |
| 6 | Trocar CPFs válidos ou ressalva com dono e data; P1 como proposta | Troquei o CPF da captura E1 por "[CPF fictício com dígito válido, valor omitido]" nos 4 documentos da F45 que o citavam. Na política, os 2 exemplos com dígito válido viraram `123.456.789-00` (inválido) (mesma máscara de saída). **Ressalva com dono e data** para fixtures, comentário de `cpf-format.ts` e a imagem E1: F-APP-8 e F-API-6, 2026-12-04. P1 é proposta (`politica-dados-pessoais-cliente.md`, linha 12). P1 a P4 até 2026-12-04, P9 até 2026-12-02 | Parcial. Restam CPFs válidos em `F26-prototipo-clientes-veiculos.md` (linhas 58 e 559, que discutem o valor) e em `docs/design/f26-frames/dados-ficticios.test.mjs:37` (teste do validador): entram em F-DOC-2 e F-APP-8 |
| 7 | VoiceOver ou TalkBack e teclado externo nas 7 telas; contraste no app; prazo 2026-12-09 | **Não feito.** Exige aparelho. Prazo registrado no F-APP-4 e em H-9 | Aberto |
| 8 | Capturar carregando e erro; lacuna de design | Capturas **não feitas** (app rodando). **Lacuna de design registrada** (D-PO-4) | Parcial |
| 9 | Capturas 360x740; PO decide N-02, N-07, PA-04, PA-05, PA-06 até 2026-11-28 | Capturas **não feitas** (aparelho). Decisão: H-3. Não decido design sem ver o Figma (D-PO-6) | Aberto: pessoa |
| 10 | Busca de espaçamento fora dos tokens | **Não feito**: é busca em código, da ORLA. Aceite no card F-APP-11 | Aberto: ORLA |
| 12 | Colar PRDs de F03a, F03c, F03d; confirmar D-8 | Mesmo bloqueio do critério 4. Confirmei as datas de D-B a D-G (D-PO-7). **D-8 segue não confirmado** | Aberto: pessoa |
| 14 | PO registra o estado da F35 por escrito | Registro na seção 2. Falta a ciência da pessoa | Registrado, aguarda ciência |
| 15 | Destino de `.f45-clone/` e `.qa-wt/`; `03e7646` | Recomendação e prazo em D-PO-8 e D-PO-9. **Não apaguei nem ocultei nada**: `git status` segue com 2 itens não rastreados | Aberto: pessoa |
| 16 | Vermelho e verde de N-06, LG-04, N-09, LG-03 | **Não feito.** Exige reverter cada correção e rodar o Jest. Fica com ORLA, CRIVO confere. Só N-05 tem prova reproduzida | Aberto: ORLA, CRIVO |

## 2. Registro do PO sobre F35 e F26

| Item | Informado | Verificado por mim | Registro |
|---|---|---|---|
| F35, código | Panorama da operação (25/11): F35 **Concluída**; F03, F04, F08, F09, F10, F26, F33, F40 também | `git merge-base --is-ancestor feat/f35-front-clientes-veiculos origin/main` deu 0. `00f3236` é o merge do PR #34, que traz o PR #36 (`1d16c3a`) | **F35 Concluída. Referência: PR #36, na `main` pelo PR #34 (`00f3236`).** Sem ressalva por ordem de merge |
| F35, histórico de OS | Depende da F06 (Pronta) | Captura `app-V2-detalhe-veiculo-historico-vazio-ios-402x874.png` | **Ressalva explícita:** estado vazio aceito como esperado; critério "parcialmente coberto" até a F06a sair |
| F26, status | Panorama: **Concluída** | Não vi frame algum; o CRIVO já registrou que não há ferramenta do Figma | Status de painel não é aprovação de design. Na revisão a F26 fica **Não verificada** até haver registro da aprovação |

Ciência da pessoa (preencher): F35 Concluída em ___ / F26 aprovada no Figma em ___ por ___ (link ou nome do frame).

Com a F35 registrada, a revisão não fica retida por ela. Continua retida pelos itens H-1 a H-4 da seção 4.

## 3. Decisões do PO

| ID | Decisão | Motivo | Quem confirma |
|---|---|---|---|
| D-PO-1 | Dúvida 3 do card: **o PO decide** se um achado é pequeno; quem executa classifica e recomenda. Em empate, vale "não pequeno" | Evita correção que escorrega para contrato ou schema | Registrado |
| D-PO-2 | Limite de 5 correções pequenas **mantido** (premissa 5). Já usado (N-05, N-06, LG-04, N-09, LG-03). Excedente vira card | Mudar o limite depois de usá-lo contraria a premissa 5 | Registrado |
| D-PO-3 | Dúvida 1: histórico de OS vazio é **esperado** até a F06a; critério "parcialmente coberto" | F06a é Pronta, sem entrega | Registrado |
| D-PO-4 | Estados sem frame na F26 (preenchido em criar, vazio em editar) são **lacuna de design**, não divergência de código | Não há referência para comparar | ESQUADRO desenha, até 2026-12-04 |
| D-PO-5 | **P9, recomendação do PO: CPF opcional**, como o parecer do VIGIA. Mínimo de dado (LGPD art. 6, III): quem só pede orçamento não precisa informar CPF. O app já trata como opcional, a API não. Se a pessoa decidir obrigatório, precisa escrever o fundamento fiscal | Política, linhas 66 e 699. É contrato, não é achado pequeno | **Pessoa, até 2026-12-02.** Sem decisão, F-API-4 e F-APP-7 não começam |
| D-PO-6 | N-02, N-07, PA-04, PA-05, PA-06 são decisão de design. O ESQUADRO apresenta opções com captura e a pessoa escolhe. Não decido sem ver o Figma | Sem acesso ao Figma | **Pessoa, até 2026-11-28** |
| D-PO-7 | Decisões abertas dos PRDs: **confirmo as datas** do relatório, seção 9: D-C, D-E, D-F e D-G até 2026-11-30; D-B até 2026-12-04. Donos como no relatório | Eram "proposta de TORRE" | Registrado. D-8 segue aberto: sem os PRDs não dá para afirmar que não há outras decisões |
| D-PO-8 | `03e7646` e as 52 mensagens com `Co-Authored-By` na `main`: **recomendo aceitar como ressalva escrita**. Corrigir exige force-push na `main` publicada e muda hashes que PRs e clones referenciam. Nenhum commit novo da F45 tem o trailer | Custo alto, ganho cosmético | **Pessoa, até 2026-11-30** |
| D-PO-9 | `.f45-clone/` e `.qa-wt/`: **recomendo não versionar nenhum**. `.qa-wt` é worktree registrado (`git worktree list`): remoção é `git worktree remove`, não `rm`. Para limpar o `git status` sem apagar, usar `.git/info/exclude` (local e reversível). Antes de apagar `.f45-clone/`, confirmar que os `verify-*.log` e `jest-*.log` dele não são a única cópia da evidência | Evidência de teste não some sem aviso | **Pessoa, até 2026-11-27** |

## 4. Pendências que dependem de pessoa

| ID | Pendência | Dono | Prazo proposto |
|---|---|---|---|
| H-1 | Ciência do registro da seção 2 (F35 e F26) | pessoa | 2026-11-26 |
| H-2 | Decidir D-PO-9 e D-PO-8 | pessoa | 2026-11-27 e 2026-11-30 |
| H-3 | Decidir N-02, N-07, PA-04, PA-05, PA-06 e **registrar a aprovação da F26 no Figma** | pessoa, ESQUADRO | 2026-11-28 |
| H-4 | Aceites escritos de D-E/P8, ADR-020 e P16 (o #22 foi mergeado sem registro) | pessoa | 2026-11-30 |
| H-5 | Colar em `docs/product/` o texto dos cards F03a, F03c, F03d e F35 (nomes sugeridos: `F03a-clientes-listar.md`, `F03c-clientes-criar.md`, `F03d-clientes-editar.md`, `F35-front-clientes-veiculos.md`) e dizer onde estão L-02 a L-08 | pessoa | 2026-11-27 |
| H-6 | Depois de H-5: BUSSOLA relê e confirma D-8; ORLA e CRIVO refazem a matriz de 146 linhas contra o texto | BUSSOLA | 1 dia útil após H-5 |
| H-7 | Política de dados P1, P2, P3, P4 (P1 como **proposta** até lá). Bloqueia o primeiro cliente real | pessoa (P1, P3), ESPRESSO (P2), BUSSOLA (P4) | 2026-12-04 |
| H-8 | P9 | pessoa | 2026-12-02 |
| H-9 | Leitor de tela, teclado externo, capturas 360x740, contraste no app renderizado | pessoa com aparelho, CRIVO | 2026-12-09 |

## 5. Cards de correção

Nenhum foi aberto no painel (sem acesso). Texto pronto para colar. O achado de origem de cada um está no relatório, seção 10.
Prioridade pelo valor para quem usa (balcão da oficina) e pelo risco. Cada card é INVEST: se passar de 3 dias, o dono quebra.

### Prioridade alta

**F-APP-2: alvo de 48 e anel de foco no "Limpar busca" e no "Fechar aviso" (A-01, A-02).** Dono ORLA. Prazo 2026-12-02.
Como atendente, quero tocar nesses controles sem errar o alvo e ver onde está o foco, para usar a lista com o dedo ou com teclado.
```gherkin
Cenário: alvo mínimo
  Dado a lista de clientes com texto na busca
  Quando meço o controle "Limpar busca"
  Então largura e altura são de pelo menos 48 dp
Cenário: anel de foco por teclado
  Dado o foco no "Fechar aviso" por teclado externo
  Então o anel de foco aparece com contraste AA contra o fundo
Cenário: borda
  Dado o aviso fechado
  Então o foco volta para o controle que o abriu
```

**F-APP-1: erro e rótulo obrigatório do campo conforme o Figma (N-01, N-03, N-04).** Dono ORLA com ESQUADRO. Prazo 2026-12-02.
Como atendente, quero erro de campo com ícone e texto, e asterisco na cor do Figma, para entender o erro sem depender de cor.
```gherkin
Cenário: erro de campo
  Dado o formulário de cliente com Nome em branco
  Quando toco em Salvar
  Então o campo mostra ícone de alerta e texto de erro
  E o nome acessível do campo inclui o rótulo e a mensagem
Cenário: asterisco
  Dado um campo obrigatório
  Então o asterisco usa o token de cor definido na F26
```

**F-APP-4: anúncio da faixa de erro e foco do diálogo de descarte (A-03, N-08).** Dono ORLA e CRIVO. Prazo 2026-12-09.
**Só fecha com VoiceOver ou TalkBack em aparelho (H-9).** Como atendente com leitor de tela, quero ouvir o erro e ter o foco preso no diálogo, para não perder dado.
```gherkin
Cenário: erro anunciado
  Dado o leitor de tela ligado e um envio com erro de validação
  Então o leitor anuncia a faixa de erro sem o foco mudar
Cenário: descartar alterações
  Dado alterações não salvas e o diálogo de descarte aberto
  Então o foco fica dentro do diálogo e volta ao botão de origem ao fechar
Cenário: erro de rede
  Dado a API indisponível ao salvar
  Então o app anuncia a falha e oferece "Tentar novamente"
```

**F-DOC-2: consolidar a política de dados do cliente em uma revisão (LG-01).** Dono VIGIA. Prazo 2026-12-02.
Como controladora dos dados, quero uma política única de finalidade, base legal, retenção e descarte, para decidir P1 a P4 sem ler 8 revisões.
Fora: aprovar o texto jurídico (é da pessoa, H-7).
```gherkin
Cenário: leitura única
  Dado o arquivo da política
  Quando listo nome, CPF, telefone, e-mail e endereço do cliente
  Então cada dado tem finalidade, base legal, prazo de retenção e forma de descarte em uma só tabela
Cenário: exemplo seguro
  Quando busco CPF no formato 000.000.000-00 em docs/product e docs/security
  Então nenhum tem dígito verificador válido
```

### Prioridade média

**F-APP-5: `f35-real-api` cria as próprias fixtures (LAC-01).** Dono ORLA. Prazo 2026-12-04.
```gherkin
Cenário: execução única
  Dado um clone novo, npm ci, API e MySQL descartável no ar
  Quando rodo f35-real-api uma vez
  Então os 34 testes passam sem semente manual e as fixtures criadas são removidas no fim
Cenário: sem API
  Dado QA_F35_API ausente
  Então a suíte é ignorada com mensagem que diz como ativá-la
```

**F-APP-10: estabilizar a suíte Jest intermitente (LAC-10).** Dono ORLA. Prazo 2026-12-04. A causa **não está provada**: o card começa por reproduzir.
```gherkin
Cenário: repetição
  Dado a suíte completa
  Quando rodo 10 vezes seguidas, uma delas com lint e typecheck em paralelo
  Então as 10 passam
Cenário: causa registrada
  Então o card registra a causa provada, e não a hipótese de estouro de tempo
```

**F-APP-8 e F-API-6: gerador `cpfFicticio` e fixtures sem CPF de dígito válido (LG-05, LG-06).** Dono ORLA (app) e ESPRESSO (API). Prazo 2026-12-04.
O app valida o dígito, então seus testes usam o gerador marcado como fictício. A API não valida o dígito, então seus testes usam valor inválido. Inclui regenerar a captura `app-E1` e o comentário de `cpf-format.ts:6`.
```gherkin
Cenário: varredura
  Dado os arquivos versionados em apps e docs
  Quando rodo a varredura de CPF com dígito válido
  Então só o gerador cpfFicticio e o teste do validador aparecem, ambos marcados como fictícios
Cenário: captura
  Então a captura E1 não mostra CPF com dígito válido
```

**F-API-1 e F-API-2: OpenAPI de Veículos, OpenAPI do detalhe e cliente anonimizado.** Dono ESPRESSO. Prazo 2026-12-02.
Os casos já adicionados em `ClienteDetalheIT` e `VeiculoIT` na rodada 2 não se repetem: o card cobre o que a matriz ainda lista como lacuna.
```gherkin
Cenário: OpenAPI
  Dado a aplicação no ar
  Quando leio /v3/api-docs
  Então cada endpoint de Clientes e Veículos lista 200, 400, 401 e 404 quando aplicável, com o schema de erro
Cenário: anonimizado
  Dado um cliente anonimizado
  Quando consulto o detalhe
  Então a resposta não traz nome, CPF, telefone, e-mail nem endereço originais
```

**F-APP-3: título de seção, ícone de editar e texto do cartão sem OS conforme o Figma (PA-01, PA-02, PA-03).** Dono ORLA com ESQUADRO. Prazo 2026-12-04.
```gherkin
Cenário: paridade
  Dado o frame aprovado e a tela rodando em 360x740
  Quando comparo estrutura, texto, ícone e tokens
  Então as três divergências deixam de existir e as capturas lado a lado ficam anexadas
```

**F-APP-7 e F-API-4: CPF opcional (LG-07, LG-09). Bloqueado por P9 (H-8).** Dono ESPRESSO e ORLA. Prazo 2026-12-04, depois da decisão.
Como atendente, quero cadastrar quem só pediu orçamento sem CPF, para coletar o mínimo.
```gherkin
Cenário: sem CPF
  Dado um cliente com nome e telefone, sem CPF
  Quando envio POST /api/v1/clientes
  Então a resposta é 201 e o CPF é gravado como NULL
Cenário: vários sem CPF
  Dado dois clientes sem CPF
  Então os dois são aceitos, sem conflito de unicidade
Cenário: CPF malformado
  Quando envio CPF com 10 dígitos
  Então a resposta é 400 no formato do ADR-011, sem ecoar o CPF
Cenário: edição retira o CPF
  Quando envio PUT com CPF vazio
  Então o CPF passa a NULL
```

### Prioridade baixa

| Card | Título | Dono | Prazo | Critério mínimo |
|---|---|---|---|---|
| F-APP-6 | nome acessível em carregamento, `Intl`, tokens do ícone de alerta, hooks e chaves sem uso (A-04, A-07, A-08, A-09, A-10) | ORLA | 2026-12-11 | Dado a tela carregando, Quando o leitor de tela foca o indicador, Então anuncia que está carregando. Dado data ou número, Então saem de `Intl`. Dado o dicionário i18n, Então toda chave tem uso |
| F-APP-9 | alinhar chaves de erro de campo ao ADR-030 (A-05) | CARTOGRAFO, ORLA | 2026-12-04 | Dado o dicionário, Quando listo as chaves, Então todas seguem `area.componente.texto` |
| F-APP-11 | busca de espaçamento fora dos tokens, com comando, saída e controle positivo (critério 10) | ORLA | 2026-12-02 | Dado o código de telas e componentes, Quando rodo a busca, Então a saída lista 0 valores fixos, e um arquivo plantado de propósito é detectado |
| F-API-3 | tolerância do token vencido e coerção de nome (ESP-01, LG-08) | ESPRESSO | 2026-12-11 | Dado nome como número JSON, Então 400. Dado token vencido há segundos, Então vale a regra de tolerância documentada |
| F-API-7 | ordenar a mensagem do 400 como `erros[]` | ESPRESSO | 2026-12-11 | Dado corpo inválido com 3 campos, Então `erros[]` vem em ordem estável |
| F-DOC-1 | alinhar `arquitetura-backend.md` aos ADRs | PERGAMINHO | 2026-12-02 | Dado o documento e os ADRs, Então nenhuma rota ou pacote contradiz um ADR |

### Fica para depois, de propósito

- **F-API-5** (`erros[]` no 409 de cliente): só começa com ADR novo que substitua a regra 7 do ADR-023. Muda contrato e não afeta o balcão.
- **F-API-8** (import-control do Checkstyle): proteção para o futuro, sem efeito para o usuário; ANCORA liga ao CI depois.
- Histórico de OS no detalhe do veículo: espera a F06a.

### Dado pessoal tocado

Nome, CPF, telefone, e-mail e endereço do cliente. Finalidade, base legal e retenção estão em
`docs/security/politica-dados-pessoais-cliente.md` e `docs/security/lgpd-registro-dados-pessoais.md`, **como proposta (P1)**,
até a pessoa validar (H-7). Nenhum card coleta dado novo. F-APP-7 e F-API-4 reduzem a coleta.

## 6. Premissas e dúvidas em aberto

Premissas
1. As datas valem a partir de 2026-11-25 e a pessoa pode trocá-las.
2. Os cards seguem a numeração do relatório, seção 10. F-APP-11 é novo, criado pelo critério 10.
3. O que não rodei (Maven, Jest, leitor de tela, capturas) segue como relato dos colegas ou como lacuna.

Dúvidas em aberto
1. A pessoa aceita D-PO-5 (CPF opcional)? Até 2026-12-02.
2. A pessoa aceita D-PO-8 (ressalva do trailer)? Até 2026-11-30.
3. Onde estão L-02 a L-08? Sem resposta, o relatório não cita esses IDs.
4. A pessoa quer mudar o limite de 5 correções nas próximas revisões? Vale decidir antes da Sprint 03.

## 7. Rodada 9 (BUSSOLA, 2026-11-26)

Autor: BUSSOLA (PO). Base: `8c2fd08`. Esta rodada não mudou código de produto. Separo **verificado hoje** (rodei o comando) do que **segue
aberto**. Não tenho painel, Figma, aparelho nem `adb`/`idb` (`which` não achou os dois).

### 7.1 Estado de cada ponto da revisão humana

| Critério | Pedido | Estado hoje | O que fiz nesta rodada |
|---|---|---|---|
| 1 | Nenhuma Aprovada; F26 Não verificada até haver registro | **Mantido.** Nenhuma linha é Aprovada; F26 Não verificada | Nada a mudar. Reclassifico a F26 só quando houver o registro da pessoa (campo da seção 2) |
| 3 | Padronizar o número de invocações do `f35-real-api` | **Resolvido.** São **3** (tabela da ORLA, rodada 2, seção 3: #1 banco vazio, #2 semente, #3 reexecução de 1 teste; #0 foi descartada) | Corrigi "2" para "3" no relatório do CRIVO (3 trechos) e no rascunho do PR. Commit `7ba425a`. Limitação mantida, destino F-APP-5. Repetir no clone novo: só se a pessoa pedir |
| 4 | Colar F03a, F03c, F03d, F35; indicar L-02 a L-08; refazer "texto ausente"; fechar LAC-13 a LAC-15 | **Aberto, bloqueado por H-5.** Repeti `git log --all --name-only -- 'docs/product/*'`: só há PRD de F03b e F04, os 3 `F35-recebido-*` e os `F10-*`. Nenhum card de F03a, F03c, F03d ou F35 | Não reconstruí o texto. Os 3 `F35-recebido-*` são requisitos de tela sem Gherkin (autoria CARTOGRAFO) e **não substituem o card**. L-02 a L-08: ver 7.2. LAC-13 a LAC-15 seguem abertas |
| 6 | Manter a ressalva dos 43 CPFs e da captura E1; reconferir o rascunho do PR | **Mantida.** Varredura de dígito verificador hoje: **43 CPFs válidos em 18 arquivos**, igual ao CRIVO; **0 no rascunho do PR**. Dono e data da ressalva: F-APP-8, F-API-6, F-DOC-2 e recaptura de E1 (VG-10), **2026-12-04** | Reconferi o rascunho do PR. Política segue **proposta**: P9 até 2026-12-02, P1 a P4 até 2026-12-04 |
| 7 | Leitor de tela e teclado externo nas 7 telas; contraste no app | **Não feito.** Exige aparelho (H-9). Prazo F-APP-4: 2026-12-09 | Roteiro da pessoa em 7.3 |
| 8 | Capturas 360x740; lacuna de design | **Parcial.** Existem capturas 402x874 de carregando e erro de leitura (L4, L5, D2, D3, V3, V4, leitura de editar). Faltam salvando, erros de campo e diálogos de descarte, e o tamanho 360x740. Lacuna de design D-PO-4 mantida | Nada novo sem aparelho |
| 9 | Capturas 360x740; PO decide DIV-2 a DIV-5, DIV-9, N-02, N-07, PA-04 a PA-06; corrigir opacidade no F40 | **Opacidade resolvida.** Decisões de design seguem com a pessoa (H-3, 2026-11-28) | Corrigi `opacity.unavailable` de 0.6 para 0.5 em `docs/design/F40-componentes-base-especificacao.md:39`. Confirmei `tokens.ts:241` = 0.5 e o teste `tab-bar-item` (13 passam). Commit `ebfa1df`. As linhas 25 e 127 do mesmo arquivo citam 0.6 como o texto **original anterior** à revisão e ficam |
| 12 | Colar os PRDs e confirmar que D-B, D-C, D-E, D-F, D-G são as únicas | **Aberto.** **D-8 segue não confirmado** | Mesmo bloqueio do critério 4 |
| 14 | Preencher "Ciência da pessoa" na seção 2 | **Em branco** (seção 2, linha 34). Não preencho por ninguém | A revisão **não fecha** sem ele |
| 15 | Destino de `.f45-clone/` e `.qa-wt/`; `03e7646`; exceção do gitleaks | **Aberto, decisão da pessoa.** Ver 7.2 | Não apaguei nem ocultei nada. Conferi a exceção do gitleaks |

### 7.2 Fatos verificados hoje

- **`git status --short`:** 2 itens (`?? .f45-clone/`, `?? .qa-wt/`). `git worktree list` registra `.qa-wt` em `00f3236` (detached).
- **`.f45-clone/`:** 531 MB, clone em `00f3236`, `git status` do clone com 0 linhas, 15 arquivos `*.log` (`verify-*`, `jest-*`, `it-novos`). **Nada por commitar dentro dele.** Perder o diretório perde só esses logs, que não estão versionados.
- **`.qa-wt/`:** 518 MB, `git status` com 0 linhas, contém `mvn-verify.log`. Também sem alteração própria.
- **Recomendação (D-PO-9 mantida):** nenhum dos dois entra no git. Se a pessoa quer guardar os logs, copiar para fora do repositório antes. Depois, `git worktree remove .qa-wt` e remover `.f45-clone/`. A alternativa sem apagar é `.git/info/exclude` (local e reversível). **A pessoa decide; não executei.**
- **Exceção do gitleaks (`43414ce`):** o regex cobre o JWT inteiro, com assinatura literal `assinatura-invalida`. O payload em base64 decodifica (`base64 -d`) para `{"sub":"1","exp":1000000000}` (ano 2001). Não libera outro token. `gitleaks detect --source . --redact`: **520 commits, no leaks found**.
- **`03e7646`:** sem mudança. D-PO-8 (aceitar como ressalva escrita) aguarda a pessoa, 2026-11-30.
- **L-02 a L-08:** só existem em `docs/design/F41-conferencia-paridade.md`, seção 4.2, e são **divergências da tela de Login** (subtítulo, placeholders, ícone de senha, tipografia, raio, faixa de erro, borda de erro). Sprint 01, fora do escopo da F45. **Não sei se são os IDs que a pessoa quis dizer.** Pergunta 3 abaixo.
- **Cards:** contei IDs distintos nos documentos: F-API-1 a 10 (10), F-APP-1 a 11 e 15 (12), F-DOC-1 e 2 (2), F-CI-1 (1) = **25**. O registro diz 21, o CRIVO e o rascunho do PR dizem 23. F-API-9 (VG-01) e F-CI-1 (VG-12) estão citados sem texto Gherkin próprio; F-APP-12 a 14 não existem. **Use esta lista para abrir no painel.**

### 7.3 O que a pessoa faz, em ordem de prazo

| Quando | O que | Onde |
|---|---|---|
| 2026-11-26 | Preencher "Ciência da pessoa" (F35 Concluída, PR #36, com a ressalva do histórico de OS) | seção 2, linha 34 |
| 2026-11-27 | Decidir `.f45-clone/` e `.qa-wt/` (7.2). Colar os 4 cards (F03a, F03c, F03d, F35) em `docs/product/` e dizer onde estão L-02 a L-08 | H-2, H-5 |
| 2026-11-28 | Registrar a aprovação da F26 no Figma (frame e quem aprovou) e decidir N-02, N-07, PA-04 a PA-06, DIV-2 a DIV-5, DIV-9 | H-3, D-PO-6 |
| 2026-11-30 | Aceitar ou recusar D-PO-8, os aceites de H-4, e abrir os cards no painel (lista de 7.2) | H-2, H-4, tarefa 14 |
| 2026-12-02 | P9 (CPF opcional, recomendação D-PO-5) | H-8 |
| 2026-12-04 | P1 a P4 (política de dados; bloqueia o primeiro cliente real) | H-7 |
| 2026-12-09 | Leitor de tela e teclado externo nas 7 telas, em aparelho: anotar o que foi anunciado em cada controle, o erro de formulário e o anel de foco do cabeçalho (N-05); medir no app o contraste do ícone de erro, do spinner, da borda de campo e do foco; capturas 360x740 | H-9, F-APP-4 |

### 7.4 Premissas e dúvidas desta rodada

Premissas
1. O número de invocações vale o da tabela primária da ORLA (3). Se a ORLA corrigir a tabela, o número muda junto.
2. A lista de 25 IDs é contagem minha por busca de texto, não leitura do painel.

Dúvidas em aberto
1. A pessoa preenche a ciência da F35 hoje (2026-11-26)?
2. O PO aceita apagar `.f45-clone/` e `.qa-wt/` depois de copiar os logs que quiser? Até 2026-11-27.
3. L-02 a L-08 são os IDs da tela de Login do F41? Se não, onde estão?
4. Os 4 cards existem em algum lugar (painel, e-mail) que eu não vejo? Se existirem, colar em `docs/product/`.

## 8. Rodada 10 (BUSSOLA, 2026-11-26, depois da revisão humana das 08:17)

Autor: BUSSOLA (PO). Esta rodada **não mudou código de produto**. Só documentação. Não tenho painel, Figma, aparelho, `adb`, `emulator` nem `idb`
(`which` não achou os três; `xcrun` existe, mas o Simulator só gera tamanhos de iPhone, não 360x740, e não opera VoiceOver).
**Verificado hoje** = rodei o comando ou li o arquivo. **Aberto** = depende de pessoa ou de aparelho.

### 8.1 Estado de cada ponto da revisão

| Critério | Pedido | Estado hoje | O que fiz |
|---|---|---|---|
| 1 | Nenhuma feature Aprovada até o aceite humano | **Mantido.** Nenhuma linha é Aprovada; F26 Não verificada | Nada a mudar. Reclassifico F26 quando a pessoa registrar a aprovação (campo da seção 2) e cito o registro |
| 3 | Repetir `f35-real-api` no clone novo, com API e MySQL; senão limitação com F-APP-5 | **Limitação mantida**, destino F-APP-5. Não repeti: exige API e MySQL no ar (ORLA, CRIVO). Na rodada 8 deram 3 invocações; o CRIVO da rodada 9 não repetiu porque `apps/` não mudou | Nada novo a anexar. Lint, tipos e Jest em clone novo seguem na rodada 9 do CRIVO (891 passam, 34 ignorados) |
| 4 | Refazer linhas de texto ausente e fechar LAC-13 a LAC-15; dizer que a matriz prova rastreabilidade e não cobertura; confirmar L-02 a L-08 | **Aberto, bloqueado por H-5.** Reconferi: nenhuma das branches `docs/f03c-bussola-prd-criar` e `docs/f35-prd-front-clientes-veiculos` tem commit além da `main`, e `git log --all` não lista PRD de F03a, F03c, F03d nem F35. Não reconstruí o texto de memória | Escrevi no relatório (seção 16) e no PR que **a matriz prova rastreabilidade, não cobertura** (105 cobertos, 18 parciais e 23 sem teste automatizado em 146). L-02 a L-08: continuam só na F41 (seção 4.2), divergências do Login. **Pergunta à pessoa: são esses os IDs?** |
| 6 | Manter a ressalva dos 43 CPFs e da E1; P9 até 12-02 e P1 a P4 até 12-04; reconferir o PR | **Mantida.** Varredura de dígito verificador refeita: **43 ocorrências, 7 CPFs, 18 arquivos**, igual ao VIGIA e ao CRIVO. Destas, 5 estão em documentos (`ADR-020`, `F45-evidencia-app-orla-rodada-2.md` com 2, `f45-sondagem-api-put-404.sh`, `politica-dados-pessoais-cliente.md`), 1 em comentário de `cpf-format.ts` e 37 em testes. Rascunho do PR: 0 | Reescrevi o rascunho do PR (contagem de cards, matriz, rodada 10). Dono e data da ressalva: F-APP-8, F-API-6, F-DOC-2 e recaptura de E1, **2026-12-04**. Política segue **proposta** |
| 7 | 7 telas com VoiceOver ou TalkBack e teclado externo; contraste no app; prazo 2026-12-09 | **Não feito.** Exige aparelho. Prazo F-APP-4: 2026-12-09 | Roteiro da pessoa no item 7.3 da seção 7 |
| 8 | Capturas 360x740 de carregando, erro, salvando, erros de campo e diálogos de descarte; lacuna de design D-PO-4 | **Parcial.** Existem 402x874 de carregando e erro. Faltam salvando, erros de campo e diálogos de descarte, e o tamanho 360x740 | Lacuna de design mantida (editar cliente, editar veículo, preenchido em criar), ESQUADRO até 2026-12-04 |
| 9 | Capturas 360x740 em `docs/design/f45-capturas`; PO registra a aprovação da F26 e decide DIV-2 a DIV-5, DIV-9, N-02, N-07, PA-04 a PA-06 até 2026-11-28 | **Aberto, pessoa.** Sem aparelho para 360x740. Não decido design sem ver o Figma (D-PO-6) | Prazo mantido: **2026-11-28** |
| 12 | Reler os PRDs e confirmar D-B, D-C, D-E, D-F, D-G como únicas; D-8 não confirmado | **Aberto.** Os PRDs de F03a, F03c e F03d seguem fora do repo. Relatório, seção 9: D-B (2026-12-04), D-C, D-E, D-F e D-G (2026-11-30) | **D-8 segue não confirmado** |
| 13 | Reconciliar 25 contra 23; conferir Gherkin próprio de F-API-9 e F-CI-1; abrir no painel até 11-30 | **Reconciliado. Painel: não aberto.** São **28 IDs, 26 para abrir**. F-API-9 e F-CI-1 **não tinham** Gherkin próprio | Criei `F45-catalogo-de-cards-de-correcao.md`: índice dos 28, Gherkin de F-API-9, F-CI-1 e F-APP-14. Achei também colisões de ID (F-API-9, ARQ-24) e uma referência errada (ADR-044 por ADR-004) |
| 14 | Pessoa preenche "Ciência da pessoa" | **Em branco** (seção 2, linha 34). Verificado hoje | Não preencho por ninguém. **A revisão não fecha sem isso** |
| 15 | Destino de `.f45-clone/` e `.qa-wt/`; `03e7646`; exceção do gitleaks | **Aberto, pessoa.** `git status --short` ainda lista os dois. Não apaguei nem ocultei nada | Recomendação D-PO-9 e D-PO-8 mantida. Exceção do gitleaks (`43414ce`): conferida de novo no final desta rodada (seção 8.3) |

### 8.2 Decisões do PO nesta rodada

| ID | Decisão | Motivo | Quem confirma |
|---|---|---|---|
| D-PO-10 | `F-API-9` fica com o **token de usuário inativo** (VIGIA). O par de telefone e ano passa a **F-API-11 / F-APP-12** | Dois cards com o mesmo ID seriam abertos por donos diferentes | Registrada; a pessoa só precisa saber ao abrir no painel |
| D-PO-11 | A dependência de F-API-9 é o **ADR-004** (JWT), não o "ADR-044" do relatório do CRIVO | ADR-044 trata de schema de peças e está numa branch da F17 | Registrada |
| D-PO-12 | **F-CI-1 entra depois de F-APP-8 e F-API-6** | Hoje a varredura acharia 43 ocorrências; o job nasceria vermelho | Registrada; a pessoa pode antecipar |
| D-PO-13 | F-API-5 e F-API-8 **não abrem no painel agora** | Sem efeito para o balcão (F-API-8) ou dependem de ADR novo (F-API-5) | Registrada |

### 8.3 Fatos verificados hoje

- Varredura de CPF com dígito válido em `git ls-files apps docs .github`: **43 ocorrências, 7 CPFs, 18 arquivos**. Script em área temporária, fora do repositório.
- IDs de card distintos em `docs/`: F-API-1 a 10, F-APP-1 a 12, 14 e 15, F-DOC-1 e 2, F-CI-1; com o F-API-11 novo, **28**.
- Branches `docs/f03c-bussola-prd-criar` e `docs/f35-prd-front-clientes-veiculos`: **0 commits** além da `main`.
- ADR-044 existe só na branch `docs/f17-cartografo-adr043-044`; trata de schema de peças.

### 8.4 Premissas e dúvidas desta rodada

Premissas
1. As datas de 2026-11-26 em diante valem como propostas; a pessoa pode trocá-las.
2. Não editei os textos do CRIVO, do VIGIA e do CARTOGRAFO além de uma correção de contagem; os erros de referência estão no catálogo.

Dúvidas em aberto
1. A pessoa preenche a ciência da F35 (seção 2, linha 34) e registra a aprovação da F26 no Figma? Prazo: 2026-11-28.
2. L-02 a L-08 são os IDs de Login da F41 (seção 4.2)? Se não, onde estão?
3. Os 4 cards (F03a, F03c, F03d, F35) existem em algum lugar que eu não vejo? Se sim, colar em `docs/product/` até 2026-11-27.
4. `.f45-clone/` e `.qa-wt/`: apagar depois de copiar os logs, ou ocultar em `.git/info/exclude`? Até 2026-11-27.
5. A pessoa abre os 26 cards no painel até 2026-11-30?

Complemento da seção 8.3 (rodada 10): `gitleaks detect --source . --redact --no-banner` deu **543 commits scanned, no leaks found** (antes dos commits desta rodada). O único CPF-formatado do catálogo e do rascunho do PR é `123.456.789-00`, de dígito inválido.
