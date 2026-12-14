# F45 rodada 6 — Paridade F26 × app, tela por estado, e auditoria WCAG 2.2 AA

- Autor: ESQUADRO (etapa 5 de 7). Data: 2026-11-26.
- Feature: F45, revisão da Sprint 02 (Clientes e Veículos).
- Arquivo Figma lido (somente leitura): `FPdB8RymAnN81pbKfizdzE`, página `20:2132`, seção F26 `106:2097`. **Nenhum nó foi criado, movido ou alterado.**
- App: simulador iOS, iPhone 17, 402 × 874 pt (capturas 3x). Figma: frames 362 × 742 exportados a 1x.
- Regra do comandante: **diferença só de plataforma não conta**. Estão fora da tabela: barra de status e ilha dinâmica do iPhone, spinner nativo do iOS (raios) no lugar do arco do Figma, fonte de sistema na barra de status e a margem de 24 pt que a exportação do Figma adiciona.

## 1. Como comparei

1. Exportei do Figma os frames F26 de cada tela (`get_screenshot`, ids na tabela) para `docs/design/f45-capturas/figma-f26-*.png`.
2. Reduzi a captura 3x do app a 1 pt por pixel (média de blocos) e montei o par Figma (esquerda) | app (direita) em `docs/design/f45-capturas/pares/` (13 pares, 828 × 874).
3. Li cada par, depois conferi no código o que a imagem sugeria (ícones, contrato de dados, tokens).
4. Medi o contraste nos pixels das capturas do app (seção 5).

Dois efeitos de captura que **não** são divergência de design: (a) os frames do Figma foram exportados com a camada "Foco por controle" ligada (anéis e números vermelhos), e (b) os dados são outros (Teodoro Lemos no Figma, Maria Souza Fictícia no app), os dois fictícios.

## 2. Tabela tela × estado

Legenda: **ok** = sem divergência de design depois de excluir plataforma. **DIV-n** = divergência, detalhada na seção 3. **sem par** = falta um dos lados (seção 4). Os números entre parênteses são os nós F26.

| Tela | Preenchido | Vazio | Carregando | Erro |
|---|---|---|---|---|
| Lista de clientes | L1 `106:2098`: **DIV-1** (abas) | L2 `106:2112`: **DIV-1** (abas); resto ok | L4 `109:2402`: **DIV-1** (abas); resto ok | L5 `109:2453`: **DIV-1**, **DIV-2**, **DIV-3** |
| Detalhe do cliente | D1 `106:2159`: **DIV-4**, **DIV-5** | sem par: D6 é proposta e não há captura do app | D2 `109:2507`: ok | D3 `109:2574`: **DIV-2**, **DIV-3**, **DIV-5** |
| Detalhe do veículo | sem par: V1 `106:2214` é demonstração com "Exemplo" | V2 `109:3030`: **DIV-5**, **DIV-6** | V3 `109:2651`: ok | V4 `109:2723`: **DIV-2**, **DIV-3**, **DIV-5** |
| Criar cliente | sem captura do app preenchido | C1 `106:2277`: **DIV-7**, **DIV-8** | sem par: C2 `110:2535` (salvando), sem captura do app | sem par: C3 a C6, sem captura do app |
| Editar cliente | E1 `106:2300`: comparado, **par não versionado** (VG-10); mesmos campos de C1, então **DIV-7** e **DIV-8** | não se aplica (edição parte de dado) | sem frame F26 (leitura); app capturado | sem frame F26 (leitura); app capturado |
| Criar veículo | sem captura do app preenchido | N1 `106:2334`: **DIV-7**, **DIV-8**, **DIV-9** | sem par: N2 `111:2589` (salvando) | sem par: N3 a N5 |
| Editar veículo | M1 `106:2368`: **DIV-7**, **DIV-8**, **DIV-9** | não se aplica | sem frame F26 (leitura); app capturado | sem frame F26 (leitura); app capturado |

Contagem: 28 células. **13 com par comparado e versionado** (mais o E1, comparado e não versionado). Sem nenhuma divergência: só **D2** e **V3**. L2 e L4 só têm a DIV-1, que vale para toda tela com barra de abas. As demais células são lacuna de captura ou de frame, não "ok".

Pares versionados: `par-L1-lista-preenchido`, `par-L2-lista-vazio`, `par-L4-lista-carregando`, `par-L5-lista-erro`, `par-D1-detalhe-cliente-preenchido`, `par-D2-detalhe-cliente-carregando`, `par-D3-detalhe-cliente-erro`, `par-V2-detalhe-veiculo-vazio`, `par-V3-detalhe-veiculo-carregando`, `par-V4-detalhe-veiculo-erro`, `par-C1-criar-cliente-vazio`, `par-N1-criar-veiculo-vazio`, `par-M1-editar-veiculo-preenchido` (todos em `docs/design/f45-capturas/pares/`).

## 3. Divergências

| Id | Onde | Figma (F26) | App | Severidade | Dono / destino |
|---|---|---|---|---|---|
| DIV-1 | Barra de abas (todas as telas com abas) | Abas inativas em Tide `#B7B2AC`, plenas | Ordens, Catálogo e Financeiro a 50% de opacidade, anunciadas como indisponíveis (`unavailable`) | Baixa. **Decisão aprovada**: o T2 da F41 manda 50% e o código segue (`tokens.ts:241`). O F26 foi clonado da referência e não desenha o placeholder | PO registra no F26 que as abas esmaecidas são o estado real até as Sprints 03 a 05. Corrigir o texto do F40 (diz 0,6) |
| DIV-2 | Ícone do estado de erro (L5, D3, V4) | `wifi-off` (arco com traço) | `cloud-offline-outline` (nuvem cortada) em `error-state.tsx:41` | Baixa (PA-07) | ORLA, ou o PO aceita o ícone do app e o F26 é atualizado |
| DIV-3 | Posição dos botões no estado de erro | "Tentar novamente" e "Voltar" logo abaixo do texto | Botões ancorados no rodapé, longe do texto | Média: em tela alta o botão fica distante da mensagem (PA-05, confirmada) | PO decide qual vale; depois ORLA ou ESQUADRO |
| DIV-4 | Card de veículo no detalhe do cliente (D1) | Título "RTK4M81 · Honda Civic", subtítulo "2018 · Preto" | Título só a placa, subtítulo "Fiat Uno" (marca e modelo) | Média, de conteúdo. **Causa:** `VeiculoResumo` só tem `id`, `placa`, `marca` e `modelo` (`vehicle-row.test.tsx:11`); a lista de veículos do cliente não devolve ano nem cor | PO e ESPRESSO: ou a API passa ano e cor no resumo, ou o F26 passa a mostrar placa e marca/modelo. Sem decisão, o app fica como está |
| DIV-5 | Ícone de editar no cabeçalho (D1, V2) | Lápis | Quadrado com lápis (`create-outline`, `client-detail-screen.tsx:70`, `vehicle-detail-screen.tsx:54`) | Baixa (PA-08) | ORLA ou atualizar o F26 |
| DIV-6 | V2, cartão do histórico vazio | Título e mensagem centralizados | Alinhados à esquerda | Baixa | ORLA (alinhar ao F26) |
| DIV-7 | Formulários, asterisco de obrigatório | Asterisco em primary `#B5453D` | Asterisco na cor do rótulo (cinza) | Baixa (N-04, confirmada em C1, N1 e M1) | ORLA |
| DIV-8 | Formulários, passo entre campos | 80 pt | 84 pt medidos na captura (o campo tem 46 de altura, 6 de espaço do rótulo e `marginBottom: spacing.md` em `text-field.styles.ts`) | Baixa | ORLA, 4 pt por campo; só vale ajustar se o PO quiser pixel a pixel |
| DIV-9 | N1 e M1, posição do botão principal | Botões ancorados no pé do corpo (espaçador `106:2329`, lido na rodada 2) | Botões logo abaixo do último campo | Média: muda onde o polegar encontra o botão e o app mostra mais espaço vazio | PO decide; ORLA implementa |

**Documentação desatualizada (não é divergência de código):** `F40-componentes-base-especificacao.md:39` diz `opacity.unavailable` = 0,6. O token e o teste estão em 0,5 (`tokens.ts:241`, `tokens.test.ts:100`) e o T2 aprovado manda 50%. Atualizar o F40.

## 4. Lacunas (declaradas, não preenchidas)

- **Sem frame F26 para a leitura dos formulários de edição.** Estados "carregando" e "erro" de E (editar cliente) e M (editar veículo) existem no app (4 capturas) e **não** têm frame correspondente: os frames E2, E3, M2 e M3 do F26 são "salvando" e "erro de envio", que são outros estados. Quem decide desenhar: PO, depois da aprovação do F26.
- **Sem captura do app** de: criar preenchido, salvando e os erros de campo (C2 a C7, N2 a N5), D6 (cliente sem veículos), V1 e os diálogos de descarte X1 a X4. Fica para ORLA, que tem o simulador.
- **Par E1 não versionado:** a captura do app mostra um CPF completo com dígito válido (VG-10, dono ORLA, prazo 2026-12-04). Gerei o par, vi e apaguei.
- **Histórico de OS com itens** não existe no app hoje (chega com a Sprint 04).

## 5. Auditoria WCAG 2.2 AA

### 5.1 Contraste medido no app renderizado (capturas 3x, em pt)

Método: em cada região, fundo = cor mais frequente; texto = pixel de maior razão contra o fundo. O anti-aliasing escurece ou clareia o pixel extremo, então a razão medida tende a ficar **igual ou abaixo** da real.

| Elemento | Primeiro plano / fundo medidos | Razão | Mínimo | Resultado |
|---|---|---|---|---|
| Título do erro | `#1E3A3F` / `#F7F5F2` | 11,14:1 | 4,5 | passa |
| Mensagem do erro e texto de carregando | `#6E6A66` / `#F7F5F2` | 4,93:1 | 4,5 | passa (folga pequena) |
| "Tentar novamente" | `#FFFFFF` / `#B5453D` | 5,41:1 | 4,5 | passa |
| "Voltar" | `#1E3A3F` / `#F7F5F2` | 11,14:1 | 4,5 | passa |
| Placeholder da busca e dos campos | `#6E6A66` / `#FFFFFF` | 5,36:1 | 4,5 | passa |
| Rótulo de campo | `#6E6A66` / `#F7F5F2` | 4,93:1 | 4,5 | passa |
| Botão "Novo cliente" | `#FFFFFF` / `#B5453D` | 5,41:1 | 4,5 | passa |
| Aba selecionada (Clientes) | `#EE8279` / `#1E3A3F` | 4,68:1 | 4,5 | passa |
| Abas indisponíveis (Ordens, Financeiro) | `#6B7676` / `#1E3A3F` | 2,59:1 | 4,5 | **isenta**: componente desabilitado (WCAG 1.4.3). O valor é o Tide a 50% de opacidade. Por segurança, não dependa deste estado para transmitir informação: o rótulo acessível diz "indisponível" |

**Não medido:** o ícone da nuvem no estado de erro e o giro do spinner (as coordenadas que usei caíram no fundo e deram 1,00:1; descartei esses dois números, não são resultado). O ícone do erro é decorativo e vem acompanhado do título, então o risco é baixo, mas a medição de 1.4.11 fica pendente. Também não medi no renderizado a borda de campo (`#8C8780` sobre `#FFFFFF`), o estado de foco nem o estado de erro de campo.

### 5.2 Rótulo, papel, foco

O que verifiquei **nesta rodada** no código: o item de aba tem `accessibilityRole="tab"`, `accessibilityLabel` com o estado e `accessibilityState={{ selected, disabled }}` (`tab-bar-item.tsx:44-48`), e o anel de foco duplo (`useFocusRing`). O botão de editar do cabeçalho recebe rótulo ("Editar cliente"). O restante (campos, botões, anúncio de erro, ordem de foco) vem das auditorias das rodadas anteriores (`F45-auditoria-codigo-i18n-tokens-a11y.md`, `F45-conferencia-paridade-wcag-sprint-02.md`) e **não** foi refeito agora.

### 5.3 O que continua sem verificação

Percurso com VoiceOver e TalkBack, teclado externo, tamanho de fonte ampliado e captura em 360 × 740 **exigem aparelho** e não foram feitos (sem `adb`, `idb`, AVD ou aparelho nesta máquina). A tarefa 7 depende disso (F-APP-4, prazo 2026-12-09). Alvo de toque de 44 pt: o `TOUCH_SLOP` completa a área de 46 de altura de campo até `minTouchTarget` (`text-field.styles.ts:16`); não medi o toque em aparelho.

## 6. Capturas e limpeza

- **Entram no repositório** (todas sem dado pessoal; os nomes e e-mails são fictícios e o CPF aparece mascarado): 12 capturas do Figma (`figma-f26-*`), 10 capturas novas do app (carregando e erro de lista, detalhe de cliente, detalhe de veículo e leitura dos formulários) e os 13 pares. Total dos pares: 1,5 MB.
- **Não entram:** o par E1 e a captura `app-E1` já versionada continuam sob VG-10.
- **Rota temporária apagada:** `apps/mobile/app/zz-capture-login.tsx` (credencial fixa e redirecionamento aberto pelo parâmetro `to`). `git status apps/` ficou vazio.
- **Recomendo apagar** `.f45-clone/` e `.qa-wt/` (cópias de trabalho não rastreadas). A decisão é humana; não apaguei.
- Scripts de montagem dos pares ficaram no diretório temporário da sessão, fora do repositório.

## 7. Decisões pedidas à pessoa

1. DIV-3 e DIV-9: botões do erro e do formulário ficam no rodapé (como o app) ou colados ao conteúdo (como o F26)?
2. DIV-4: a lista de veículos do cliente passa a trazer ano e cor, ou o F26 muda para placa e marca/modelo?
3. DIV-2 e DIV-5: o F26 adota os ícones do app, ou o app adota os do F26?
4. DIV-1: registrar no F26 que o estado das abas indisponíveis é o T2 (50%).
5. Desenhar frames de leitura (carregando e erro) para editar cliente e editar veículo, depois da aprovação do F26.
