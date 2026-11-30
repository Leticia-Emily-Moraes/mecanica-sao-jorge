# F45 · Checklist dos frames F26 por tela e estado (rodada 10)

Autoria: ESQUADRO (etapa 5 de 7). Data: 2026-11-26. Arquivo Figma `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção F26 `106:2097`. Sessão Figma `7e202f92-6a7e-4393-b719-45a5ae59b084`.

**A F26 segue "aguardando aprovação".** Não consegui conferir o registro de aprovação no Figma (`get_comments` negado por permissão; não contornei). Quem registra a aprovação é o PO (prazo 2026-11-28).

Tudo abaixo vem de leitura dos nós (`use_figma`, só leitura) e de exportação (`get_screenshot`). Os dados são fictícios. Medidas em pt, a partir da borda externa do frame (362 × 742 = 360 × 740 mais 1 px de borda; por isso a margem lateral aparece como 17 e vale 16 dentro do frame).

## 1. O que eu fiz no arquivo do Figma

- Exportei 37 frames F26 com `get_screenshot`. Os frames trazem a camada **"Foco por controle (sobreposição de especificação)"** (ex.: `120:1550` no C3), que desenha anéis e bolinhas numeradas por cima e distorce a comparação de paridade.
- Para as capturas "limpas" eu **ocultei** essa camada nos 37 frames, exportei e **restaurei** (`visible=true`). Conferi a leitura de volta: 37 frames com a camada visível, 0 ocultas. É a única escrita da rodada; nenhum nó foi criado, movido, renomeado ou apagado.
- As ferramentas de instrução do Figma (`get_figma_skill`, skill `figma-use`) não estavam disponíveis para mim. Fiz a escrita em passos mínimos e conferi por leitura. Registro isso como risco menor.

## 2. Capturas

PNG de 410 × 790 (o frame de 362 × 742 mais margem do exportador), sem camada de foco, em `docs/design/f45-capturas/figma-f26-sem-foco/`, nome `<código>-<nó com hífen>.png`. Para ver a ordem de foco, use as capturas **com** a camada (seção 2.2).

### 2.1 Telas × estados

| Tela | Vazio | Carregando | Erro | Preenchido |
|---|---|---|---|---|
| Lista de clientes | L2 `106:2112`; busca sem resultado L3 `106:2128` | L4 `109:2402` | L5 `109:2453` | L1 `106:2098`; com aviso L6 `106:2146` |
| Detalhe do cliente | **sem frame** (cliente sem veículos) | D2 `109:2507` | D3 `109:2574` | D1 `106:2159`; com aviso D4 `109:2809`, D5 `109:2877` |
| Criar cliente | C1 `106:2277` (formulário em branco) | C2 `110:2535` (salvando) | C3 `106:2409`, C4 `110:2576`, C5 `110:2625`, C6 `110:2674` | **sem frame** (D-PO-4) |
| Editar cliente | não se aplica | E2 `110:2718` (salvando); **leitura sem frame** | E3 `110:2762` | E1 `106:2300` |
| Detalhe do veículo | V2 `109:3030` (histórico 0) | V3 `109:2651` | V4 `109:2723` | V1 `106:2214`; com aviso V5 `109:2959` |
| Criar veículo | N1 `106:2334` | N2 `111:2589` (salvando) | N3 `106:2440`, N4 `111:2632`, N5 `111:2683` | **sem frame** (D-PO-4) |
| Editar veículo | não se aplica | M2 `111:2729` (salvando); **leitura sem frame** | M3 `111:2775` | M1 `106:2368` |

Diálogo de descartar: X1 `119:905` (criar cliente), X2 `119:976` (editar cliente), X3 `119:1041` (criar veículo), X4 `119:1120` (editar veículo).

Lacunas de design que mantenho como lacuna (D-PO-4): leitura (carregando) de editar cliente e de editar veículo, e "preenchido" pronto para salvar em criar cliente e criar veículo. Também não há frame de "cliente sem veículos" no detalhe do cliente (os propostos D6, D7, D8, V6 e L8 estão em `135:*`, página errada, N-07, e fora da lista de 37).

### 2.2 Capturas com a camada de foco (só para ordem de foco)

Em `docs/design/f45-capturas/`: `figma-f26-C2-criar-cliente-salvando-110-2535.png`, `figma-f26-C3-criar-cliente-erro-campos-106-2409.png`, `figma-f26-E2-editar-cliente-salvando-110-2718.png`, `figma-f26-N3-criar-veiculo-erro-campos-106-2440.png`, `figma-f26-X1-descartar-criar-cliente-119-905.png`, `figma-f26-V1-detalhe-veiculo-preenchido-106-2214.png`. As bordas vermelhas em E-mail e CPF no C3 dessas capturas são a camada de foco, não inconsistência do design.

As capturas antigas de `f45-capturas/figma-f26-*` (rodadas anteriores) e de `f35-capturas/` não tive como confirmar se estão com a camada ligada; use a pasta `figma-f26-sem-foco/` para paridade.

### 2.3 O que não consegui

- Capturas 360 × 740 **do app** (carregando, erro, salvando, erros de campo, descarte): preciso de aparelho/emulador em 360 × 740. As do app existentes são iOS 402 × 874. Fica em F-APP-4 (2026-12-09).
- Leitor de tela real (VoiceOver/TalkBack) e teclado externo: dependem de aparelho. Nada aqui foi ouvido.

## 3. Elementos comuns (valem para todas as telas, salvo nota)

| Item | Valor lido |
|---|---|
| Moldura | 360 × 740, fundo `#F7F5F2` |
| Cabeçalho | 56 de altura, `#1E3A3F` (petro); título Barlow Condensed SemiBold 21 branco em x 57; seta de voltar 18 × 18 em x 20 |
| Voltar / Editar | área de toque 44 × 44 em (7,7) e (309,7), nos frames de formulário e detalhe |
| Rótulo de campo | Inter Medium 13, `#6E6A66` (obrigatórios: cor mista com o asterisco, não lida por texto misto) |
| Campo | 328 × 46, raio 8, fundo `#FFFFFF`, borda 1 `#8C8780`; texto Inter Regular 15 petro; placeholder Inter Regular 15 `#6E6A66`; recuo interno 15 |
| Campo com erro | borda 2 `#B5453D`; mensagem Inter Regular 13 `#B5453D` com ícone 14 × 14 à esquerda (x 17), texto em x 37 |
| Faixa de erro | 328 × 66 (dois campos ou erro de rede) ou 328 × 46 (um campo), fundo `#F6E7E5`, borda 1 `#E2B5B0`, ícone 18 em x 30, texto Inter Regular 14 `#923631` em x 58 |
| Botão primário | 328 × 50, `#B5453D`, texto Inter Semi Bold 15 branco; em editar, dois botões de 159 × 50 (Cancelar contorno petro + Salvar alterações) |
| Salvando | mesmo botão com spinner branco 16 × 16 e "Salvando…"; campos com fundo `#F1F5F9` |
| Espaçamento do formulário | rótulo 16, vão 6, campo 46, vão 12 (passo 80 entre campos); botão a y 675 nos frames com faixa e nos de veículo, y 621 em C1 e C2 |
| Barra de abas | Inter Medium 11 `#B7B2AC` (inativa), Inter Semi Bold 11 `#EE8279` (selecionada), em y 717 |
| Aviso de sucesso | texto Inter Medium 14 branco a y 695 (L6 633); fundo do aviso **não li** |

Quebras de linha manuais no Figma (aparecem como `⏎` na leitura): faixa do C3 ("para⏎salvar."), endereço do E1 ("São⏎Paulo/SP") e texto dos diálogos. Na implementação não devem entrar como `\n` nas chaves i18n.

## 4. Checklist por tela

Legenda: ✔ lido e coerente com o catálogo da F26; ⚠ achado; ○ não lido.

### 4.1 Lista de clientes (L1 a L6)

- Textos ✔: título "Clientes"; busca "Buscar por nome, telefone ou e-mail" (46 de altura, texto Inter Regular 14 `#6E6A66`, ícone à esquerda); cartões de 328 × 66 com avatar de iniciais (Barlow Condensed SemiBold 17 branco), nome Inter Semi Bold 15 petro e telefone Inter Regular 13 `#6E6A66`; botão "Novo cliente" (328 × 50, y 613); vazio "Nenhum cliente cadastrado" (Barlow Condensed SemiBold 20 petro) com "Cadastre o primeiro cliente para abrir ordens de serviço." e botão "Novo cliente" 288 × 50; sem resultado "Nenhum resultado" / "Nenhum cliente encontrado para "Lauro"." / botão "Cadastrar "Lauro""; carregando "Carregando clientes…" com spinner petro 36 × 36; erro "Não foi possível carregar" / "Verifique a internet da oficina e tente de novo." com "Tentar novamente" (primário) e "Voltar" (secundário), ambos 288 × 50; aviso L6 "Cliente "Otávio Neves" cadastrado.".
- Tokens ✔: petro no cabeçalho, no título dos estados e no spinner; primary nos botões; `#6E6A66` nos textos de apoio.
- Tipografia ✔: Barlow Condensed nos títulos e avatar; Inter no resto.
- Espaçamento ✔: cartões a cada 78 (66 + 12), primeiro a y 131.
- Ícones ✔ lidos só como instância (lupa, setas); não medi traço.
- Alvos: cartão 66, busca 46, botões 50 ✔. Abas: sem reação lida no nó, **○ não medi como controle** (as 4 abas medem 90 × 62 na rodada anterior).

### 4.2 Detalhe do cliente (D1 a D5)

- Textos ✔: título é o nome do cliente (Barlow Condensed SemiBold 21, 246 de largura); avatar de iniciais e nome Barlow Condensed SemiBold 22 petro; linhas "Telefone", "E-mail", "CPF", "Endereço" (rótulo Inter Regular 14 `#6E6A66`, valor Inter Medium 14 petro, alinhado à direita); CPF mascarado `***.*56.7**-**`; seção "Veículos (2)" (Barlow Condensed SemiBold 15 `#6E6A66`); cartões de veículo 328 × 66 ("RTK4M81 · Honda Civic", "2018 · Preto"); "+ Veículo" 328 × 50 contorno; carregando "Carregando cliente…"; erro "Não foi possível carregar" com "Tentar novamente" e "Voltar"; avisos D4 "Alterações salvas." e D5 "Veículo cadastrado." (D5 mostra "Veículos (3)").
- Tokens ✔ petro e primary; contorno do "+ Veículo" petro.
- Alvos ✔: Voltar e Editar 44 × 44; cartões 66; botões 50.
- ⚠ D4, D5 e V5: o aviso de sucesso não tem botão de fechar desenhado e a duração não está no arquivo (WCAG 2.2.1). Já era o N-06 do app.
- ⚠ Sem frame de cliente sem veículos.

### 4.3 Criar cliente (C1 a C6)

- Textos ✔: "Novo cliente"; "Nome completo *" (placeholder "Ex.: João da Silva"), "Telefone (opcional)" ("(11) 90000-0000"), "E-mail (opcional)" ("nome@example.com"), "CPF (opcional)" ("000.000.000-00") com apoio "Só preencha se o cliente pedir nota fiscal.", "Endereço (opcional)" (328 × 76, "Rua, número, bairro, cidade"); aviso de finalidade "Usamos seu nome, telefone e e-mail só para atender seu veículo e avisar sobre or…"; botão "Salvar cliente".
- Erros ✔: "Informe o nome do cliente."; "Telefone incompleto. Use (11) 90000-0000."; "CPF inválido. Confira os 11 números."; "Já existe um cliente com este CPF."; faixa "Corrija os 2 campos destacados para salvar." (C3), "Corrija o campo destacado para salvar." (C4, C5) e "Não foi possível salvar. Verifique a internet da oficina e tente de novo." (C6).
- ⚠ **R10-02** O aviso de finalidade (base legal e uso do dado) existe em C1 e C2 e **não** aparece em C3 a C6. Não sei se é omissão de desenho por falta de espaço ou rolagem. Para o VIGIA/PO: confirmar que a tela real mostra o aviso em qualquer estado.
- ⚠ A faixa de erro vem abaixo dos campos no Figma; no app está no topo (PA-05, decisão do PO).
- Alvos ✔: botão 50, campos 46, Voltar 44.

### 4.4 Editar cliente (E1 a E3)

- Textos ✔: "Editar cliente"; mesmos campos preenchidos com dados fictícios ("Teodoro Lemos", "(11) 90000-0001", "teodoro.lemos@example.com", "123.456.789-00"); endereço "Rua Modelo, 100 · Jardim Exemplo · São Paulo/SP"; botões "Cancelar" e "Salvar alterações"; E2 "Salvando…"; E3 faixa "Não foi possível salvar. Verifique a internet da oficina e tente de novo.".
- ⚠ **R10-01 (reconfirma P-14)** O campo **Endereço** tem borda `#E2DEDA` 1 pt em E1, E2, E3 e X2 (nos frames de criar é `#8C8780`). Razão 1,34:1 sobre branco: reprova 1.4.11 se o campo for editável. O app usa `#8C8780`. A decisão é do PO/design: corrigir o Figma ou aceitar o app como referência.
- ○ Leitura (carregando) sem frame.

### 4.5 Detalhe do veículo (V1 a V5)

- Textos ✔: título é a placa (Barlow Condensed SemiBold 21); "Honda Civic" (Barlow Condensed SemiBold 22), dono "Teodoro Lemos" (Inter Regular 13 `#6E6A66`); linhas "Placa", "Ano", "Cor"; seção "Histórico de OS (3)"; itens "OS #0207 · Troca de pastilhas", "09/11/2026 · R$ 455,00", selos "EM ANDAMENTO" e "ENTREGUE" (Inter Semi Bold 12 branco) e etiqueta "Exemplo" (Inter Semi Bold 12 petro); vazio "Nenhuma OS neste veículo" / "As ordens de serviço deste veículo vão aparecer aqui."; carregando "Carregando veículo…"; erro "Não foi possível abrir este veículo…" com "Tentar novamente" e "Voltar"; aviso V5 "Alterações salvas.".
- ✔ Datas e valores aparecem já formatados no Figma; no app devem vir de `Intl` (pt-BR).
- ○ Fundo dos selos de status: li só a cor do texto; contraste de "ENTREGUE" não foi medido nesta rodada (a medição de 20/11 deu o menor texto 4,68:1 no arquivo todo).
- Alvos ✔: Voltar e Editar 44 × 44.

### 4.6 Criar veículo (N1 a N5)

- Textos ✔: "Novo veículo"; "Cliente: Teodoro Lemos" (fonte mista, não lida por trecho); "Placa *" ("AAA0A00"), "Marca *" ("Ex.: Fiat") e "Modelo *" ("Ex.: Uno") em duas colunas de 159, "Ano (opcional)" ("2020"), "Cor (opcional)" ("Ex.: Prata"); botão "Salvar veículo".
- Erros ✔: "Placa inválida. Use ABC1D23 ou ABC1234."; "Informe o modelo."; "Ano inválido."; "Esta placa já está cadastrada."; faixa "Corrija os 3 campos destacados para salvar." (N3), "Corrija o campo destacado para salvar." (N4), "Não foi possível salvar. Verifique a internet da oficina e tente de novo." (N5).
- ⚠ **R10-03** No N3, "Marca *" é obrigatória e está vazia, mas **não tem mensagem de erro** (Modelo tem); a faixa diz "3 campos" (Placa, Modelo, Ano). Falta Marca ou a faixa deveria dizer 4. Pedir ao design/PO a regra.
- ○ Borda dos campos de meia largura (Marca, Modelo, Ano, Cor) não li; li só a dos de largura total.

### 4.7 Editar veículo (M1 a M3)

- Textos ✔: "Editar veículo"; campos preenchidos (RTK4M81, Honda, Civic, 2018, Preto); "Cancelar" e "Salvar alterações"; M2 "Salvando…"; M3 faixa de erro de rede.
- ○ Leitura (carregando) sem frame.

### 4.8 Diálogos de descartar (X1 a X4)

- Textos ✔: título "Descartar alterações?" (Barlow Condensed **Bold** 22, petro, 276 × 26, o único Bold da F26); "O que você digitou neste formulário será perdido." (Inter Regular 14 `#6E6A66`); "Continuar editando" (primário 276 × 50, texto branco) e "Descartar" (contorno 276 × 50, texto petro).
- ⚠ PA-06 segue aberto: não há botão de fechar (X) no diálogo.
- ○ Não li: fundo do botão primário do diálogo, véu atrás do diálogo, foco inicial e retorno do foco.

## 5. Contraste (WCAG 1.4.3 e 1.4.11)

Cores lidas nos nós; razões calculadas pela fórmula da WCAG (script em Python, entrada: os hex abaixo).

### 5.1 Texto

| Par | Razão | Resultado |
|---|---|---|
| Petro `#1E3A3F` sobre `#F7F5F2` / branco / `#F1F5F9` | 11,14 / 12,12 / 11,07 | passa AA |
| `#6E6A66` (apoio, rótulo, placeholder) sobre branco / `#F7F5F2` / `#F1F5F9` | 5,36 / 4,93 / 4,89 | passa AA |
| Mensagem de campo `#B5453D` (13 pt) sobre `#F7F5F2` | 4,97 | passa AA |
| Mensagem `#B5453D` sobre `#F6E7E5` | 4,50 | passa no limite (não usada assim: a mensagem de campo fica sobre o fundo) |
| `#923631` sobre `#F6E7E5` (faixa de erro) | 6,26 | passa AA |
| Branco sobre `#B5453D` (botão, "Salvando…") | 5,41 | passa AA |
| Branco sobre petro (cabeçalho) | 12,12 | passa AA |
| Aba selecionada `#EE8279` sobre petro | 4,68 | passa AA (texto de 11 pt, pequeno) |
| Aba inativa `#B7B2AC` sobre petro | 5,76 | passa AA |
| `#3E6E4A` sobre branco | 5,94 | passa (se for o fundo do aviso, branco sobre ele dá o mesmo valor; **não confirmei** que é o fundo) |

### 5.2 Não texto

| Elemento | Par | Razão | Resultado |
|---|---|---|---|
| Ícone de erro do campo (14 × 14, traço `#B5453D`) | sobre `#F7F5F2` | 4,97 | passa (mín. 3:1); a mensagem ao lado carrega o sentido |
| Spinner de carregando (36, petro) | sobre `#F7F5F2` | 11,14 | passa; o texto "Carregando…" também informa |
| Spinner de salvando (16, branco) | sobre `#B5453D` | 5,41 | passa |
| Borda de campo `#8C8780` 1 pt | sobre `#F7F5F2` / branco / `#F1F5F9` | 3,28 / 3,56 / 3,25 | passa (mín. 3:1) |
| Borda de campo com erro `#B5453D` 2 pt | sobre `#F7F5F2` / branco | 4,97 / 5,41 | passa |
| **Borda do Endereço em E1/E2/E3/X2 `#E2DEDA`** | sobre branco / `#F7F5F2` | 1,34 / 1,23 | **reprova** (R10-01) |
| Borda da faixa de erro `#E2B5B0` | sobre `#F7F5F2` | 1,68 | decorativa; o texto tem 6,26 |
| Borda do cartão `#E2DEDA` | sobre `#F7F5F2` | 1,23 | o cartão tem texto e seta; interpretação a conferir pelo CRIVO |
| Anel de foco petro (botão, cartão) | sobre `#F7F5F2` | 11,14 | passa |
| Anel de foco branco (cabeçalho, abas) | sobre petro | 12,12 | passa |

O anel de foco **não** foi relido nesta rodada: usei o padrão da folha `113:2666` e as razões da conferência de 20/11. A cor do ícone de erro da faixa (18 × 18) e do ícone da lupa também não li; só as instâncias. Quem tem 1.4.11 em dúvida é a cor do traço desses ícones.

## 6. Alvo de toque (2.5.8 e mínimo 48 do projeto)

| Controle | Medida lida | WCAG 2.5.8 (24) | Projeto (48) |
|---|---|---|---|
| Voltar, Editar | 44 × 44 | passa | **abaixo de 48** no design; o app usa 36 com `hitSlop` até 48 (código, não testado em aparelho) |
| Botões primário/secundário | 328 × 50, 288 × 50, 276 × 50, 159 × 50 | passa | passa |
| Campos | 328 × 46 | passa | 46 < 48; o app usa `hitSlop` até 48 |
| Busca | 328 × 46 | passa | idem |
| Cartões de cliente e de veículo | 328 × 66 | passa | passa |
| Abas | 90 × 62 (rodada anterior) | passa | passa; não relido como controle |
| Fechar do aviso | não desenhado | n/a | n/a (N-06) |

## 7. Achados novos desta rodada

| Id | Achado | Onde | Quem decide |
|---|---|---|---|
| R10-01 | Borda do Endereço `#E2DEDA` (1,34:1) em editar cliente; continua o P-14 | E1 `106:2300`, E2 `110:2718`, E3 `110:2762`, X2 `119:976` | PO / design |
| R10-02 | Aviso de finalidade (LGPD) só aparece em C1 e C2 | C3 a C6 | PO + VIGIA |
| R10-03 | Marca obrigatória vazia sem erro no N3 | N3 `106:2440`, X3 `119:1041` | PO / design |
| R10-04 | Voltar e Editar com 44, abaixo do mínimo de 48 do projeto | todas as telas | PO (aceitar 44 do design com `hitSlop`, ou subir) |

## 8. Para a ORLA

1. A referência visual limpa é `figma-f26-sem-foco/`; a ordem de foco vem das capturas da seção 2.2.
2. Tokens e medidas das seções 3 e 4 são a régua do confronto; o que está como ⚠ ou ○ **não** é para implementar sem decisão.
3. Capturas 360 × 740 do app e o roteiro de leitor de tela: preciso de aparelho, F-APP-4 (2026-12-09).
4. Decisões do PO até 2026-11-28: aprovação da F26, DIV-2 a DIV-5, DIV-9, N-02, N-07, PA-04, PA-05, PA-06, e agora R10-01 a R10-04.
