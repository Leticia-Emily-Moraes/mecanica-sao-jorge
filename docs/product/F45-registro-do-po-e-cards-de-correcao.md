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

## 9. Rodada 14 (BUSSOLA, 2026-11-30, depois das rodadas 11 a 13 de CRIVO, ESQUADRO e ORLA)

Autor: BUSSOLA (PO). Esta rodada **não mudou código de produto**. Só documentação. Sem painel, sem Figma, sem aparelho.
**Verificado hoje** = rodei o comando nesta rodada. **Relato** = li o documento de outro agente e não repeti. **Aberto** = depende de pessoa ou de aparelho.

### 9.1 Fatos verificados hoje

| # | Fato | Comando | Saída |
|---|---|---|---|
| 1 | A `main` local de referência é `4eb0e13` (PR #57, 26/11). A branch está **34 commits à frente** e **81 atrás** | `git rev-parse --short origin/main`; `git rev-list --count origin/main..HEAD`; `git rev-list --count HEAD..origin/main` | `4eb0e13`; `34`; `81` |
| 2 | **O PR #62 desta mesma branch já foi mergeado** em 26/11 23:06 (`0151ca3`, pais `00f3236` e `e14ad13`). A `main` tem o estado de 25/11 dos documentos da F45. Os 34 commits seguintes **não estão na `main`** | `git show -s --format='%h %p %s' 0151ca3`; `git merge-base --is-ancestor f06c4e0 origin/main` | `e14ad13` é o segundo pai; `f06c4e0` não é ancestral (saída 1) |
| 3 | O rascunho do PR estava **errado**: citava base `00f3236`, "55 commits atrás" e `dada75a`. Reescrito em `F45-pr-rascunho-corpo.md` | leitura do arquivo | base real `4eb0e13` |
| 4 | Trazer a `main` para a branch dá **1 conflito**, em `docs/design/figma.md` | `git merge-tree --write-tree --name-only HEAD origin/main` | `CONFLICT (content): Merge conflict in docs/design/figma.md` |
| 5 | O diff da branch contra a `main` não tem código de produto | `git diff --shortstat origin/main...HEAD`; `... -- apps`; `git diff --name-only origin/main...HEAD` | 107 arquivos, 2927 inserções, 140 remoções; `apps/` **vazio**; fora de `docs/` só `.gitleaks.toml`; 24 `.md`, 78 `.png`, 1 `.mjs`, 1 `.py`, 2 `.sh`, 1 `.toml` |
| 6 | Commits da branch: padrão Conventional Commits e sem coautor | `git log --format=%s origin/main..HEAD` filtrado por regex; `git log --format=%B origin/main..HEAD` com `grep -ic co-authored` | `0` fora do padrão; `0` |
| 7 | Maior PNG da evidência | `ls -lS docs/design/f45-capturas/*/*.png docs/design/f45-capturas/*.png` | 210 191 bytes (`app-C1-...`) |
| 8 | **ADR-017 e ADR-020 seguem `proposto` na `main`**: o aceite de H-4 não aconteceu | `git show origin/main:docs/architecture/adr/<arquivo>` com `grep -i status` | `status: proposto` nos dois |
| 9 | **Nenhum PRD de F03a, F03c, F03d nem card de F35 existe em qualquer ref** | `git log --all --name-only --format= -- 'docs/product/F03a*' 'docs/product/F03c*' 'docs/product/F03d*' 'docs/product/F35-front*' 'docs/product/F35-prd*'` | vazio |
| 10 | "Ciência da pessoa" (seção 2, linha 34) segue **em branco** | `sed -n 34p` | `Ciência da pessoa (preencher): ... ___` |
| 11 | CPF com dígito válido: **43 ocorrências, 7 CPFs, 18 arquivos**; 5 em documentos (4 arquivos), 1 comentário de produto, 37 em testes. Igual ao CRIVO e ao VIGIA | script de varredura em área temporária, fora do repositório | `ocorrencias 43 cpfs distintos 7 arquivos 18` |
| 12 | `git status --short`: **9 itens não rastreados**. `.f45-clone/` e `.qa-wt/` (da F45) mais **7 worktrees de outras features** (`.cartografo-wt`, `.cartografo-f11i-wt`, `.cartografo-f14-wt`, `.espresso-wt`, `.espresso-f11m-wt`, `.espresso-f14-wt`, `.espresso-f17-wt`; branches de F05a, F11, F14, F17). Eram 2 na rodada 10 | `git status --short`; `git worktree list` | 9 linhas `??` |
| 13 | IDs de card distintos em `docs/*.md` (o `F-APP-13` aparece só como "não existe") | `grep -rhoE --include='*.md' 'F-(API\|APP\|DOC\|CI)-[0-9]+' docs \| sort -u` | 29 textos, **28 cards** |

Relato do CRIVO (rodada 13, não repeti): na branch `7876b3a`, `mvn clean verify` deu 418 testes sem falha; na `main` `4eb0e13`, 508 testes sem falha; app (lint 0 erros e 15 avisos, tipos sem erro, 891 passam e 34 ignorados), igual nos dois. Gitleaks sem achado em 608 commits.

### 9.2 Estado dos pontos da revisão humana (só o que mudou desde a seção 8)

| Critério | Estado hoje | O que mudou |
|---|---|---|
| 1 | **Mantido.** Nenhuma Aprovada; F26 Não verificada | Nada. A F26 só sai de "Não verificada" com registro de aprovação |
| 3 | **Resolvido em parte.** Clone novo, `npm ci`, lint, tipos e Jest repetidos pelo CRIVO (relato) na branch e na `main`. `f35-real-api` segue em 3 invocações (limitação, F-APP-5) | O clone novo na `main` atual foi feito pelo CRIVO |
| 4 e 12 | **Aberto, bloqueado por H-5.** Fato 9 | Confirmei de novo que o texto não está em nenhuma ref. D-8 segue não confirmado |
| 6 | **Ressalva mantida** (fato 11), com dono e data: F-APP-8, F-API-6, F-DOC-2 e recaptura de E1, **2026-12-04**. Política P1 segue proposta; P9 até 2026-12-02; P1 a P4 até 2026-12-04 | Não troquei os 5 CPFs de documento: F-DOC-2 é do VIGIA e inclui o ADR-020, que é do CARTOGRAFO |
| 7 | **Não feito.** Exige aparelho. Prazo 2026-12-09 (F-APP-4) | Nada |
| 8 e 9 | **Parcial.** ESQUADRO fechou a conferência das 7 telas (13 pares de captura e 24 por frame x código, relato) em `F45-paridade-fechamento-rodada-11.md`. As divergências reais já têm card (F-APP-1, 2, 3 e 15). Faltam capturas 360x740 e a decisão sobre DIV-2 a DIV-5, DIV-9, N-02, N-07, PA-04, PA-05, PA-06 e a aprovação da F26 | O prazo de 2026-11-28 **venceu sem registro** |
| 10 | **Atendido** pela busca do CRIVO (rodada 8: 1 linha, `zIndex: 1`, que não é espaçamento, com controle positivo) | Nada |
| 14 | **Registrado por mim (seção 2), sem ciência da pessoa** (fato 10) | Nada |
| 15 | **Aberto, pessoa.** Piorou: 9 itens (fato 12). `03e7646` sem decisão | Ver D-PO-16 |
| 16 | **Atendido** (CRIVO, rodada 8: vermelho e verde de N-06, LG-04, N-09 e LG-03 reproduzidos; N-05 antes) | Nada |

### 9.3 Decisões do PO

| ID | Decisão | Motivo | Quem confirma |
|---|---|---|---|
| D-PO-14 | O que está nesta branch vai em um **PR de continuação**, com base na `main` atual (`4eb0e13`), e não reabre o #62. Antes do PR: trazer a `main` para a branch e resolver o conflito de `docs/design/figma.md` (fato 4). **ESQUADRO resolve**, porque o arquivo é do design; eu não resolvo conflito de Figma às cegas. Depois, o CRIVO repete o `verify` e os testes do app no resultado do merge | O #62 já está mergeado, então a base do rascunho antigo não existe mais. Como `apps/` não tem diferença contra a `main` (fato 5), o `verify` da `main` (508 testes, relato) deve valer para o merge, mas isso é **inferência**, não evidência | Pessoa autoriza o merge e o PR; ESQUADRO e CRIVO executam |
| D-PO-15 | **Proposta de mínimo para fechar a F45** (a pessoa decide): (a) ciência da F35 (H-1); (b) destino de `.f45-clone/`, `.qa-wt/` (D-PO-9) e `03e7646` (D-PO-8). A F26 pode fechar como **Não verificada, com ressalva escrita**, e fica com data (H-3). O resto (leitor de tela, 360x740, cards) já tem card e data e **não retém o fechamento** | Premissa 6 do card: o que sobrar não bloqueia o fechamento. Segurar a revisão por item que exige aparelho trava a Sprint 03 sem ganho | **Pessoa**, até 2026-12-02 |
| D-PO-16 | Os **7 worktrees de outras features** não são da F45 e **não entram na limpeza desta revisão**. Dono: quem abriu cada um (F05a, F11, F14, F17). Não apagar antes de conferir que a branch tem push; usar `git worktree remove`, nunca `rm`. Para o `git status` ficar limpo sem apagar, `.git/info/exclude` (local); o ambiente negou essa escrita na rodada anterior e eu não contorno | Apagar worktree alheio pode perder commit sem push | **Pessoa** |
| D-PO-17 | **Prazos vencidos viram nova proposta**, sem mudar os que dependem de data externa: H-1, H-2 (D-PO-8 e D-PO-9), H-3, H-4 e H-5 passam para **2026-12-02**. Mantidos: P9 em 2026-12-02, P1 a P4 em 2026-12-04, F-APP-4 em 2026-12-09 | Os prazos de 26, 27, 28 e 30/11 venceram sem registro (fatos 8 a 10 e CRIVO, rodada 13). Repetir a data vencida não obriga ninguém | Pessoa pode trocar |
| D-PO-18 | **Ordem de decisão pedida à pessoa**, por valor para quem usa: (1) P9, CPF opcional (destrava F-API-4 e F-APP-7, que reduzem coleta de dado); (2) ciência da F35 e aprovação da F26 (2 linhas); (3) aceites de ADR-017 e ADR-020; (4) destino dos diretórios; (5) política P1 a P4 | P9 e a política bloqueiam o **primeiro cliente real**; o resto é governança da revisão | Registrada |

### 9.4 Cards de correção (tarefa 14)

Sem mudança: **28 IDs, 26 para abrir** (fato 13 e `F45-catalogo-de-cards-de-correcao.md`). **Nenhum aberto no painel**: não tenho acesso. Poderia abrir como issues no GitHub com `gh`, mas isso publica o texto no repositório remoto e o painel da operação não é o GitHub. **Não fiz** e peço confirmação (dúvida 5).

Dado pessoal tocado: nenhum novo. Finalidade, base legal e retenção seguem em `docs/security/politica-dados-pessoais-cliente.md`, como **proposta (P1)**.

### 9.5 Premissas e dúvidas desta rodada

Premissas
1. A `origin/main` local (`4eb0e13`) é a atual. **Não fiz `git fetch`**: se o remoto tiver commit mais novo, a contagem de commits atrás muda.
2. O `verify` da `main` vale para o merge (D-PO-14) enquanto `apps/` não tiver diferença. Inferência até o CRIVO repetir.
3. As datas novas (D-PO-17) são propostas.

Dúvidas em aberto
1. A pessoa preenche a ciência da F35 e registra a aprovação da F26, ou aceita fechar com a F26 Não verificada (D-PO-15)? Até 2026-12-02.
2. A pessoa autoriza o PR de continuação com merge da `main` (D-PO-14)? Até 2026-12-02.
3. Quem é dono dos 7 worktrees de F05a, F11, F14 e F17, e cada branch tem push? Até 2026-12-02.
4. Os 4 cards (F03a, F03c, F03d, F35) existem em algum lugar que eu não vejo? Se sim, colar em `docs/product/`. Sem eles o D-8 não fecha.
5. Posso abrir os 26 cards como issues no GitHub, ou a pessoa abre no painel?

## 10. Rodada 15 (BUSSOLA, 2026-11-30, depois da revisão humana de 30/11 22:29)

Autor: BUSSOLA (PO). Esta rodada **não mudou código de produto**. Só documentação. Sem painel, sem Figma, sem aparelho e sem `git fetch`.
**Verificado hoje** = rodei o comando nesta rodada. **Relato** = li o documento de outro agente e não repeti. **Aberto** = depende de pessoa ou de aparelho.

### 10.1 Fatos verificados hoje

| # | Fato | Comando | Saída |
|---|---|---|---|
| 1 | A `origin/main` local segue em `4eb0e13`. A branch está 45 commits à frente e 81 atrás (eram 34 à frente na rodada 14) | `git rev-parse --short origin/main`; `git rev-list --count origin/main..HEAD` e `HEAD..origin/main` | `4eb0e13`; `45`; `81` |
| 2 | CPF de dígito válido em `docs/` e `.github/` (arquivos versionados): **1 ocorrência**, o controle positivo do CRIVO em `F45-relatorio-crivo-final.md:285`. Troquei por marcador | `python3 -I cpfscan.py docs .github` (script na área temporária, fora do repositório; dígito verificador sobre `git ls-files`) | antes `ocorrencias 1`; depois `ocorrencias 0` |
| 3 | CPF de dígito válido em `apps/`: **38 ocorrências, 7 CPFs, 14 arquivos** (4 de API, 10 do app; 1 é comentário de `cpf-format.ts`). Igual ao número da revisão humana. **Não troquei**: é código de teste, e as trocas são F-API-6 e F-APP-8 (2026-12-04) | `python3 -I cpfscan.py apps` | `ocorrencias 38 cpfs 7 arquivos 14` |
| 4 | A varredura olha a **branch**. Na `main` `4eb0e13`, VIGIA e CRIVO (relato) contam 53 ocorrências em 23 arquivos, 9 deles em `docs/`. Esses 9 saem com o merge da branch (VG-14). **A varredura de `docs/` esperando 0 só vale depois do merge**, que ainda não aconteceu | relato VIGIA, seção 10; CRIVO, rodada 14 | não repeti na `main` |
| 5 | Nenhum PRD de F03a, F03c, F03d nem card de F35 existe em qualquer ref | `git log --all --name-only --format= -- 'docs/product/F03a*' 'docs/product/F03c*' 'docs/product/F03d*' 'docs/product/F35-front*' 'docs/product/F35-prd*'` | vazio (0 linhas) |
| 6 | "Ciência da pessoa" (seção 2, linha 34) segue **em branco** | `sed -n 34p` | `... em ___ / ... em ___ por ___` |
| 7 | `git status --short`: 9 itens não rastreados, os mesmos da rodada 14 (`.f45-clone/`, `.qa-wt/` e 7 worktrees de outras features) | `git status --short \| wc -l` | `9` |
| 8 | **Colisão de ID achada hoje:** `F-API-10` era o card de validar o dígito do CPF (catálogo, CRIVO) e é o card do `historicoOs` (CARTOGRAFO, ARQ-25, nome que a revisão humana usa). Resolvida em D-PO-20 | `grep -rn "F-API-10" docs` | 4 arquivos com o nome antigo |
| 9 | O trecho de `docs/design/figma.md` ao redor da linha 792 não tem CPF na branch. O conflito de `figma.md` com a `main` (rodada 14, fato 4) segue **sem resolução**: não o resolvi (D-PO-14, é do ESQUADRO, com autorização da pessoa) | `sed -n 785,795p docs/design/figma.md` | trecho da F45 rodada 2, sem CPF |

### 10.2 Estado de cada ponto da revisão humana (o que mudou hoje)

| Critério | Estado | O que fiz |
|---|---|---|
| 1 | **Mantido.** Nenhuma Aprovada; F26 Não verificada. O ESQUADRO precisa da permissão `get_comments` para ler a aprovação (na rodada 2 foi negada) | Nada a mudar. Modelo fixado em 10.4 (campo "Fonte da decisão") |
| 3 | **Limitação mantida com 3 invocações** em todos os documentos. A ORLA entrega a F-APP-5 até 2026-12-04 e repete com API e MySQL no ar | Reconferi o número no relatório, no CRIVO e no PR |
| 4 e 12 | **Aberto, bloqueado por H-5** (fato 5). **L-02 a L-08 só existem em `docs/design/F41-conferencia-paridade.md`, seção 4.2, e são divergências do Login (Sprint 01)**; está escrito na matriz (`F45-matriz-gherkin-x-teste.md:289`) e no relatório (seção 15). **D-8 não foi confirmada nem registrada**: os PRDs não existem no repositório e não os reli. A matriz vale como **rastreabilidade, não como prova de cobertura** dos cenários aprovados; o CRIVO refaz as 146 linhas depois de H-5 | Nenhum texto reconstruído de memória |
| 6 | **Ressalva mantida com dono e data**: 38 CPFs em 14 arquivos de `apps/` e a captura E1, F-API-6 e F-APP-8, **2026-12-04**. P9 proposta até 2026-12-02; P1 a P4 até 2026-12-04. **VG-15** (emails de 3 testes da Sprint 01 no formato `<nome>.<sobrenome>@<domínio da oficina>`): **pergunta à pessoa, sem resposta** | Troquei o último CPF válido de `docs/`. Repetir a varredura de `docs/` na `main` depois do merge (fato 4) |
| 7 | **Não atendido.** Exige aparelho. F-APP-4, ORLA com aparelho, **2026-12-09**. Teste de componente não substitui. **Se a revisão fechar antes, o PO precisa registrar a ressalva por escrito** (modelo em 10.5) | Nada rodou |
| 8 e 9 | **Parcial.** Sem app rodando em 360x740 nesta sessão. Lacunas de design D-PO-4 mantidas (preenchido em criar, vazio em editar). Decisões da pessoa (N-02, N-07, PA-04 a PA-06, DIV-2 a DIV-5, DIV-9, N-01): prazo vencido, nova proposta **2026-12-02**. **Botão de ícone, 36 contra 44: medir no app antes do card F-APP-15** | Acrescentei o passo ao F-APP-15 (10.3) |
| 11 | **Reescrito.** O critério e a dúvida 1 passam a dizer **"até a F-API-10 sair"** (D-PO-19). A captura `app-V2-detalhe-veiculo-historico-vazio-ios-402x874.png` é a evidência do bloco vazio | Atualizei relatório, matriz, relato do CRIVO e verificação do MERIDIANO. Card F-API-10 no catálogo, seção 4.4 |
| 14 | **Linha 34 em branco** (fato 6). Nenhum agente preenche. **A revisão permanece aberta** até a pessoa preencher com "F35 Concluída (PR #36)" ou com ressalva escrita sobre o `historicoOs`, prazo proposto 2026-12-02 | Nada |
| 15 | **Aberto, pessoa.** Os 9 itens seguem (fato 7). `03e7646` sem decisão. Exceção do gitleaks `43414ce`: conferida na rodada 9; o CRIVO repetiu na rodada 14 (relato, 608 commits sem achado). O corpo do PR de continuação foi atualizado e não tem CPF válido | Nada apagado nem ocultado |

### 10.3 Passo acrescentado ao F-APP-15 (critério 9)

Antes de abrir o F-APP-15, a ORLA mede o botão de ícone **no app renderizado**: hoje o código tem 36 e o Figma tem 44. Aceite: o card registra a medida real e adota 44 se o alvo de toque ficar abaixo disso.
É um passo de um card já existente e não muda o escopo dele.

### 10.4 Modelo do relatório (instrução do comandante)

O relatório tem **uma linha por feature**, sempre com estas colunas. Sem comando executado, a coluna "Comando" diz "nenhum rodado" e o status não passa de "Não verificada".

| Coluna | Regra |
|---|---|
| Feature | F03 (F03a), F04, F08 (F03b), F09 (F03c), F10 (F03d), F26, F35 |
| Status | **Aprovada**, **Com ressalva** ou **Reprovada**; ou **Não verificada** quando falta a fonte. Nenhuma feature é Aprovada nesta revisão |
| Evidência | arquivo e linha, número de testes, captura; relato é marcado como relato |
| Comando | o que foi executado e por quem; ou "nenhum rodado" |
| Fonte da decisão | quem decidiu e onde está o registro (link, nome do frame, data). Obrigatória para sair de "Não verificada" |

Regra de reclassificação da F26: de **Não verificada** para **Aprovada** só com registro da pessoa (frame, quem e data); para **Com ressalva** se a pessoa aceitar fechar sem ela, citando a fonte. Estado de hoje: `F45-relatorio-revisao-sprint-02.md`, seção 4 (7 linhas, nenhuma Aprovada).

### 10.5 Ressalva escrita para a pessoa assinar (se a revisão fechar antes de 2026-12-09)

Proposta de texto, **não registrada por ninguém**: "Aceito fechar a revisão da Sprint 02 com os critérios 7 e 8 não atendidos (leitor de tela, teclado externo, contraste no app renderizado e capturas 360x740), com prazo 2026-12-09 no card F-APP-4. Assinado por ___ em ___."

### 10.6 Decisões do PO

| ID | Decisão | Motivo | Quem confirma |
|---|---|---|---|
| D-PO-19 | O critério 11 e a dúvida 1 passam a dizer "até a **F-API-10** sair". Substitui D-PO-3 na parte do gatilho; estado vazio esperado e "parcialmente coberto" continuam | A F06a lista OS e não preenche `historicoOs` (ARQ-25); a F06 não encerra o critério | Registrada |
| D-PO-20 | **F-API-10 = historicoOs** (nome que a revisão e o CARTOGRAFO usam). O card de validar o dígito do CPF vira **F-API-12** | Um ID para duas coisas faz dois donos abrirem o mesmo número | Registrada |
| D-PO-21 | F-API-10 **abre no painel agora e começa só depois da F18** (OS criar, bloqueada). Prazo: F18 mais 2 dias úteis, definido pelo PRUMO quando a F18 desbloquear | Sem a F18 não há OS criada pela API para testar; abrir agora preserva o rastro (ARQ-25) | Pessoa abre no painel; PRUMO fixa a data |
| D-PO-22 | **D-8 não é confirmada nem registrada** | Não existem os PRDs de F03a, F03c e F03d para reler | Depende de H-5 |

Contagem de cards desta rodada: **29 IDs, 27 para abrir** (F-API-1 a 12, F-APP-1 a 12, 14 e 15, F-DOC-1 e 2, F-CI-1; menos F-API-5 e F-API-8). Os textos anteriores (28 e 26) são das rodadas 10 e 14.
**Nenhum card foi aberto no painel** (sem acesso). Não abri como issues no GitHub: publicaria o texto no remoto sem confirmação.

### 10.7 O que a pessoa faz (ordem de valor, prazos novos)

| Quando | O que |
|---|---|
| 2026-12-02 | P9 (CPF opcional, D-PO-5); ciência da F35 (linha 34) ou ressalva escrita sobre o `historicoOs`; aprovação da F26 ou aceite de fechar sem ela; aceites de ADR-017 e ADR-020; destino de `.f45-clone/`, `.qa-wt/` e `03e7646`; autorizar o PR de continuação com o merge da `main`; colar os 4 cards em `docs/product/` (H-5); confirmar o VG-15; abrir os 27 cards no painel |
| 2026-12-04 | P1 a P4 (política de dados; bloqueia o primeiro cliente real); F-API-6 e F-APP-8 (CPFs de teste) |
| 2026-12-09 | Leitor de tela, teclado externo, capturas 360x740 e contraste no app (F-APP-4) |

### 10.8 Premissas e dúvidas

Premissas
1. A `origin/main` local (`4eb0e13`) é a atual; não fiz `git fetch`.
2. A varredura de CPF conta só arquivo versionado (`git ls-files`); não olha `.f45-clone/` nem os worktrees.
3. As datas de 2026-12-02 em diante são propostas.

Dúvidas em aberto
1. A pessoa preenche a linha 34 (ciência da F35) e aprova a F26 no Figma, ou assina a ressalva de 10.5? Até 2026-12-02.
2. Os emails de teste do VG-15 são de pessoas reais? Até 2026-12-02.
3. Os 4 cards (F03a, F03c, F03d, F35) existem em algum lugar que eu não vejo?
4. A pessoa abre os 27 cards no painel, ou autoriza o PO a abrir como issues no GitHub?
