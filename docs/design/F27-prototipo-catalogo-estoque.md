# F27 — Protótipo de alta fidelidade de Catálogo e Estoque (Figma)

- Autor: ESQUADRO (etapa 1 de 3 da rota: ESQUADRO → ORLA → CRIVO)
- Data: 2026-11-24 (entrega); **2026-11-26 (ajustes da revisão humana, seção 0)**
- Feature: F27, Sprint 03, P1, critérios US-PROTO-CAT-01 a 15
- Estado: **aprovado com ressalvas pela pessoa em 2026-11-24** (informação do briefing da revisão; o registro formal está em `docs/design/figma.md`, seção "F27 · Registro de aprovação"). Os ajustes pedidos estão tratados na seção 0; os que dependem da pessoa estão marcados. A F27 é o gate do ADR-007: a F36 (front) só começa com este registro feito (ver `figma.md`).
- Não avalio critérios nem escrevo cenários de teste: isso é da etapa do CRIVO.

## 0. Ajustes da revisão humana (2026-11-26)

| Crit. | Pedido | Como resolvi | Estado |
|---|---|---|---|
| 2 | Frames de erro e carregando na edição de serviço; carregando na edição de peça | **S14** `246:855` (editar serviço, carregando), **P16** `246:874` (editar peça, carregando), **S15** `247:884` (editar serviço, erro 400), **S16** `247:980` (editar serviço, falha de conexão). Ligados ao fluxo: S10 → Salvar → S15; tecla 3 em S10 → S14; tecla 3 em P10 → P16; S14 e P16 abrem S10 e P10 em 1,5 s | Feito. **Não bloqueia a F36** (nenhum frame novo muda estrutura; reaproveitam os mesmos componentes). Registrado em `figma.md` |
| 4 | Percorrer em modo Present e provar o retorno de P12, S5 e P5 | **Não consegui acionar o modo Present** (o MCP não o abre). Evidência no lugar: releitura do grafo gravado, frame a frame (seção 7): **P12** → voltar vai a M1 e M1 volta a P1; **S5** → voltar vai a S1; **P5** → voltar vai a P1. Nenhum frame sem saída | **Parcial.** Falta a pessoa percorrer o clique real |
| 5 | Folha de foco da F27 e anel revisado por imagem além de P1 e M5 | Folha **F27-F** `251:921` criada (362 × 1.905; 12 controles, com contraste medido). Revisei por imagem os anéis dos frames da seção, além de P1 e M5; achei **a lacuna do seletor Serviços/Peças sem anel em 11 frames** (S1 a S5, S13 e P1 a P5) e corrigi, renumerando a ordem de foco | Feito. O CRIVO reproduz o contraste (seção 8) |
| 6 e 8 | Registro por escrito da aprovação com ressalvas e da exceção da F39 | `docs/design/figma.md`, seção "F27 · Registro de aprovação" | Feito |
| 9 | Falha de rede nos formulários de serviço e de peça, e erro na edição de serviço | **S16** (editar serviço), **S17** `247:1040` (novo serviço), **P17** `248:1220` (nova peça), **P18** `248:1332` (editar peça), mais **S15** (erro 400 na edição de serviço). O banner de erro não apaga o que a pessoa digitou | Feito |
| 10 | Registrar a premissa "saída maior que o saldo bloqueia" | Registrada em `figma.md` como premissa confirmada: M5 mostra o 409. Os textos de erro seguem suposição até a F16; a F36 ajusta ao contrato real | Feito |
| 13 | `Intl.NumberFormat` pt-BR | Dono: ORLA, verificar no Hermes (iOS e Android). Eu conferi nos frames **R$ 1.234,50** (cartão "Revisão completa" na S1) e **1,5 hora** (cartão "Alinhamento e balanceamento" na S1) | Frames conferidos; verificação no Hermes é da ORLA |
| 15 | Paridade visual da F26/F41 depois da edição de componentes compartilhados | Seção 6. Conferi por imagem 2 cabeçalhos da referência F41 e um frame da F28 com campo em erro; sem quebra de layout. **Não tenho captura "antes" desses frames**, então não provo pixel a pixel. O token `placeholderError` segue **sem aprovação** | Parcial |

**Reconferência de 2026-11-30 (sessão nova, só leitura no Figma, nada editado):**

- A seção `191:4113` tem **43 frames de tela** `F27-S/P/M…` e a folha `F27-F` (`251:921`), nos mesmos ids da seção 4. A seção ainda se chama "aprovado com ressalvas em 2026-11-24".
- Grafo relido por script no arquivo (inclui reações dentro de instâncias): **164 reações, 43 frames alcançáveis a partir de S3, 0 órfãos, 0 sem saída**, igual à seção 7. Retornos: **P12** → M1, M1 → P1 (também P13, P14, P15); **S5** → S1 e P5; **P5** → P1 e S5; **S14** → S1 e S10; **P16** → P1 e P10; **S15** → S1 e S16.
- **Continua sem fazer:** o modo Present (o MCP não o aciona), a versão nomeada do arquivo, o leitor de tela real, e o "antes" dos frames da F41/F28. Esses itens seguem com a pessoa, como em `figma.md`.
- Não li as instruções de ferramenta do Figma (`get_figma_skill` não está disponível nesta sessão); usei só leitura.

## 1. Base dos frames: a F39 continua sem wireframe aprovado

O wireframe aprovado da F39 não existe (`docs/design/F39-redesenho-wireframes-navegacao.md` segue "BLOQUEADO"). A base foi a referência `FPdB8RymAnN81pbKfizdzE`, como na F26. **Foi escolha minha, não decisão da pessoa.** Se a F39 mudar a estrutura de alguma tela, os frames afetados precisam ser refeitos. Quem decide: a pessoa.

## 2. Onde está o trabalho

- Arquivo `FPdB8RymAnN81pbKfizdzE`, página `20:2132` "02 — Alta fidelidade", **seção `191:4113`** "F27 — Catálogo e Estoque", com **43 frames de telas** de nível superior (362 pt de largura; 742 de altura na maioria, P10 e P11 mais altos, P18 com 932), nomeados `F27-<código> …`, mais a folha de foco `F27-F` (`251:921`). A seção deixou de se chamar "aguardando aprovação".
- Cada frame tem a camada "Foco por controle (sobreposição de especificação; ocultar para paridade)" e, abaixo dele, a "Anotação de acessibilidade" (ordem de foco, rótulo, o que o leitor anuncia).
- Ponto de partida do fluxo: **S3** (`197:4263`, carregando), que abre a lista de serviços (S1) depois de 1,5 s.
- Nada fora da seção foi alterado, exceto os componentes compartilhados listados na seção 6.

## 3. Dúvidas do briefing: premissas confirmadas na revisão de 2026-11-24

| # | Dúvida | O que fiz | Estado |
|---|---|---|---|
| 1 | Depende da F39 | Ver seção 1 | Exceção aceita em 2026-11-24 (ver `figma.md`); segue aberta até a F39 ter wireframe aprovado |
| 2 | Histórico: tela própria ou seção do detalhe? | **Tela própria** (P12 a P15), aberta por "Ver histórico desta peça" | **Confirmada** |
| 3 | Posição do Catálogo na barra inferior | Terceira aba, entre Clientes e Financeiro. **A barra do arquivo tem 4 abas**, não as 5 da F34; não inventei a quinta | **Confirmada** (3ª aba de 4) |
| 4 | Saída maior que o saldo bloqueia? | **Bloqueia**, com erro 409 desenhado (M5): "Saída maior que o estoque atual." A F16 não está implementada | **Confirmada** (bloqueia). Texto e código de erro seguem suposição até a F16; a F36 ajusta ao contrato real |
| 5 | Histórico mostra o usuário? | **Não mostra** (sem dado pessoal no arquivo) | Premissa; não consta entre as confirmadas na revisão |

Outras escolhas minhas, sem pergunta no briefing:

- **Editar peça não tem campo de quantidade** (P10, P11): a quantidade aparece só como "Estoque atual" (leitura) e muda por movimentação. O wireframe F24 prevê "Quantidade em estoque" na edição; divirjo porque o critério da feature e o modelo (`MovimentacaoEstoque`) tratam o saldo como resultado de movimentações. **Confirmado na revisão de 2026-11-24.**
- **"Saldo após a saída: 10 un."** aparece em M2, M6 e M8. É um auxílio calculado no cliente (estoque atual − quantidade); **não vem do contrato da F16** e pode sair sem afetar o resto. **Confirmado na revisão como cálculo no cliente.**
- Alerta "Estoque baixo" quando `quantidade <= mínimo` (ADR-035), calculado no service; a Vela de ignição (4 un., mínimo 4 un.) mostra o alerta de propósito.

## 4. Os frames

| Código | Tela e estado | Id |
|---|---|---|
| S1 | Serviços, lista preenchida | `194:4122` |
| S2 | Serviços, vazio | `197:4195` |
| S3 | Serviços, carregando (ponto de partida) | `197:4263` |
| S4 | Serviços, erro de carregamento | `197:4317` |
| S5 | Serviços, busca sem resultado | `197:4387` |
| S6 | Novo serviço, formulário vazio | `198:4367` |
| S7 | Novo serviço, erro de validação (400) | `198:4433` |
| S8 | Novo serviço, nome repetido (409) | `198:4514` |
| S9 | Novo serviço, salvando | `198:4590` |
| S13 | Novo serviço, sucesso | `198:4658` |
| S10 | Editar serviço ativo | `198:4750` |
| S11 | Editar serviço inativo | `198:4821` |
| S12 | Confirmar inativação | `198:4897` |
| P1 | Peças, lista preenchida com "Estoque baixo" | `198:4976` |
| P2 | Peças, vazio | `198:5127` |
| P3 | Peças, carregando | `198:5201` |
| P4 | Peças, erro de carregamento | `198:5259` |
| P5 | Peças, busca sem resultado | `198:5333` |
| P6 | Nova peça, formulário vazio | `199:4825` |
| P7 | Nova peça, erro de validação (400) | `199:4903` |
| P8 | Nova peça, código repetido (409) | `199:5001` |
| P9 | Nova peça, salvando | `199:5089` |
| P10 | Editar peça (sem campo de quantidade) | `199:5169` |
| P11 | Editar peça, erro de validação (400) | `201:4981` |
| P12 | Histórico da peça, preenchido | `202:5051` |
| P13 | Histórico da peça, vazio | `202:5125` |
| P14 | Histórico da peça, carregando | `202:5190` |
| P15 | Histórico da peça, erro | `202:5246` |
| M1 | Movimentar estoque, vazio | `203:5082` |
| M2 | Movimentar estoque, preenchido | `203:5146` |
| M3 | Movimentar estoque, erro de tipo e quantidade (400) | `203:5217` |
| M4 | Movimentar estoque, ajuste sem motivo | `203:5299` |
| M5 | Movimentar estoque, saída maior que o saldo (409) | `203:5380` |
| M6 | Movimentar estoque, registrando | `204:5214` |
| M8 | Movimentar estoque, erro de conexão | `204:5245` |
| M7 | Movimentação registrada, com estoque baixo | `204:5275` |
| S14 | Editar serviço, carregando (novo em 2026-11-26) | `246:855` |
| P16 | Editar peça, carregando (novo) | `246:874` |
| S15 | Editar serviço, erro de validação (400) (novo) | `247:884` |
| S16 | Editar serviço, falha de conexão ao salvar (novo) | `247:980` |
| S17 | Novo serviço, falha de conexão ao salvar (novo) | `247:1040` |
| P17 | Nova peça, falha de conexão ao salvar (novo) | `248:1220` |
| P18 | Editar peça, falha de conexão ao salvar (novo, 362 × 932) | `248:1332` |

A folha de foco `F27-F` (`251:921`) é especificação, não tela, e por isso fica fora desta contagem de 43.

**Lacunas conhecidas:** não há frame de sucesso para **edição de serviço**, **cadastro de peça** e **edição de peça** (a edição de serviço volta à lista S1; o cadastro de peça volta à lista P1 depois de 1,5 s). A pessoa decide se precisam de frame próprio. Mudança na demonstração: o "Salvar alterações" de S10 agora leva a S15 (erro), então **o caminho de sucesso da edição de serviço deixou de aparecer na cadeia demonstrativa**; S11 continua indo direto a S1.

## 5. Componentes

### Reaproveitados (F28/F41 e F26)

Botão `174:3037`, Campo de texto `174:3063` (variante Erro editada, ver seção 6), Banner, Busca `20:1532`, Navegação inferior, cabeçalhos principais `20:1592` e `20:1516`.

### Novos (7), cada um com a justificativa

| Componente | Id | Por que nenhum existente resolve |
|---|---|---|
| Badge de catálogo | `191:4124` | "Estoque baixo" (primary, ícone + texto) e "Ativo/Inativo" precisam de selo com ícone; o Banner é de largura total |
| Card de serviço | `192:4154` | O cartão de cliente é de pessoa (avatar, telefone); serviço tem nome, valor e tempo |
| Card de peça | `192:4185` | Peça tem código, saldo, mínimo, preço e ação de movimentar |
| Seletor segmentado | `193:4158` | A aba Serviços/Peças e o Tipo da movimentação precisam de duas e três opções exclusivas; não há equivalente |
| Alternância Ativo-Inativo | `198:4357` | O catálogo pede ativar e inativar sem excluir; não há controle de estado binário |
| Diálogo de confirmação | `198:4358` | A inativação pede confirmação; a F26 só tem diálogo de sair do formulário, com outro conteúdo |
| Linha de movimentação | `202:5048` | Linha do histórico: tipo, quantidade com sinal, motivo e data |

## 6. Edições em componentes compartilhados (efeito além da F27)

- **Campo de texto, variante Erro:** texto de apoio com a cor `color/text/placeholderError` (`209:2039`, **token proposto por mim**, ainda sem aprovação) para o placeholder em campo com erro passar 4,5:1.
- **Cabeçalhos `20:1592` e `20:1516`:** alvo de toque do botão levado a 44 × 44 pt. Afeta as instâncias das telas de referência que usam esses cabeçalhos.
- **Paridade F26/F41/F28 (conferida em 2026-11-26, por leitura do arquivo e por imagem):**
  - Os cabeçalhos `20:1592` e `20:1516` têm, fora da F27, **4 instâncias**, todas na referência F41 (frame `20:1065`: telas 1q, 1r, 1t e 1u; ids `20:1517`, `20:1593`, `20:1599`, `20:1524`). Medem 360 × 56, com o botão de 44 × 44 e sem sobreposição com o título (vi `20:1517` e `20:1593`). **A F26 não usa esses dois cabeçalhos** (usa o `174:3018`), então não foi afetada por esta edição.
  - O Campo de texto em erro aparece, fora da F27, em **4 frames da F28** (N2 `177:3549`, P7 `185:4342`, D12 `226:5437`, P13 `227:5437`) e na F27. Vi N2: layout intacto, texto de apoio legível. A F28 não é da F27: **é efeito colateral que a pessoa precisa saber.**
  - **Não tenho captura "antes" desses frames**, então a conferência prova que nada quebrou, não que cada pixel é igual. A planilha `F41-valores-fpdb8.md` descreve o botão de usuário do cabeçalho `10:981`/`20:1079` com 36 × 36; não li de volta se os cabeçalhos `20:1516` e `20:1592` tinham 36 × 36 antes, e não afirmo.
  - **Pendente com dono:** a pessoa aprova o token `color/text/placeholderError` (`209:2039`) e a mudança 36 → 44 nas telas da F41; sem isso a F41 e a F28 não são paridade exata com o que foi aprovado antes.
- **Seletor segmentado:** ajuste de espaçamento para o alvo de 44 pt.
- **Busca `20:1532`:** o traço do ícone da lupa passou a usar `color/text/placeholder` (`89:716`); antes media 2,5:1 e reprovava em 3:1 (WCAG 1.4.11).
- **Linha de movimentação:** os textos de tipo e quantidade de "Entrada" ligados à variável existente `color/spring green/34` (primitiva; **não criei token semântico de sucesso**).

## 7. Navegação (modo Prototype)

Lido de volta do arquivo em 2026-11-26, relendo cada frame por id e incluindo as reações de nós dentro de instâncias: **164 ligações; 43 frames alcançáveis a partir de S3, 0 órfãos, 0 sem saída; todos chegam a S1.** (A primeira leitura da noite deu 128 porque não olhava dentro das instâncias; a contagem de 140 da entrega anterior era de 36 frames.) A conferência foi por leitura do grafo gravado. **O MCP não aciona o modo Present, e não percorri o clique real.**

**Retornos pedidos na revisão (crit. 4), lidos no grafo:** S5 → voltar → S1. P5 → voltar → P1. P12 → voltar → M1, e M1 → voltar → P1 (P12 não volta direto a P1: passa por M1. Se a pessoa preferir voltar direto, é uma troca de destino). S12 → Voltar → S10 e Inativar → S11.

**Ligações novas desta revisão:**

| De | Ação | Para |
|---|---|---|
| S10 | Salvar alterações | S15 (erro 400) → S16 (falha de conexão) → S1 |
| S10 | tecla 3 | S14 (carregando), que abre S10 em 1,5 s |
| S8 | Salvar | S17 (falha de conexão) → S9 → S13 |
| P8 | Salvar | P17 (falha de conexão) → P9 → P1 |
| P10 | tecla 3 | P16 (carregando), que abre P10 em 1,5 s |
| P11 | Salvar | P18 (falha de conexão) → P1 |
| S14, P16 | voltar | S1, P1 |

A tabela abaixo é a da entrega de 2026-11-24 e continua valendo, exceto onde a tabela acima a substitui.

| De | Ação | Para |
|---|---|---|
| S3 | espera 1,5 s | S1 |
| S1 | cartão de serviço ativo / inativo | S10 / S11 |
| S1 | Novo serviço | S6 |
| S1 | aba Peças | P1 (nos estados S2 a S5, o estado equivalente P2 a P5) |
| S1 | busca | S5 |
| S6 → S7 → S8 → S9 | Salvar (cadeia demonstrativa) | S9 vai a S13 em 1,5 s |
| S10 | alternância | S12 |
| S12 | Inativar / Voltar | S11 / S10 |
| S11 | alternância | S10 |
| S10, S11 | Salvar alterações | S1 |
| P1 | cartão de peça / "Movimentar estoque" | P10 / M1 |
| P1 | Nova peça | P6 |
| P6 → P7 → P8 → P9 | Salvar (cadeia demonstrativa) | P9 vai a P1 em 1,5 s |
| P10 | Salvar → P11 (erro) → P1; botões compactos | P11 / M1 |
| P12 | Movimentar estoque | M1 |
| P14 | espera 1,5 s | P12 |
| P15 | Tentar novamente / Voltar | P14 / M1 |
| M1 → M3 → M4 → M5 → M8 | Registrar (cadeia demonstrativa) | próximo erro |
| M8 | Tentar novamente | M6, e M6 vai a M7 em 1,5 s |
| M2 | Registrar | M6 |
| M7 | Movimentar estoque / voltar | M1 / P1 |
| M1 a M8 | "Ver histórico desta peça" | P12 |
| Todo formulário | voltar e Cancelar | S1 ou P1 |

Teclas 2, 3 e 4 nas listas levam aos estados vazio, carregando e erro (como na F26).

**Sem destino de propósito:** abas Ordens, Clientes e Financeiro; botão de usuário; seletor "Tipo" (abrir lista); alternância da peça; itens do histórico.

## 8. Acessibilidade (medição de 2026-11-24)

Medido por script no arquivo, com a luminância relativa do WCAG 2.2, sobre os 36 frames (sem a camada de foco e sem as anotações), empilhando fundo e opacidade dos ancestrais.

- **Texto:** 527 trechos; **menor razão 4,68:1; 0 abaixo do mínimo.**
- **Ícones e traços:** 267; **menor razão 3,56:1; 0 abaixo de 3:1.** Uma primeira medição achou 2 traços da lupa em 2,5:1, corrigidos (seção 6) e remedidos.
- **Alerta "Estoque baixo":** primary com ícone e texto; não depende só de cor.
- **Frames novos (S14 a S17, P16 a P18), medidos em 2026-11-26 pelo mesmo método:** texto, 76 trechos, **menor razão 4,93:1** ("Carregando serviço…"); ícones e traços, 26, **menor razão 6,26:1**; banner de erro 6,26:1 nos 5 frames que o têm; 201 preenchimentos e traços, **0 soltos** (todos ligados a variável); 76 textos, **0 sem estilo**. As contagens abaixo (527 textos, 267 ícones, 1.374 preenchimentos) são dos 36 frames originais e **não foram refeitas para os 43**; os 7 frames novos foram medidos à parte, acima.
- **Alvo de toque:** todos os controles com reação ≥ 44 × 44 pt (diálogo 270 × 50). As abas sem destino não foram medidas como controle.
- **Foco visível:** a camada de foco desenha um anel em cada controle navegável e um selo numerado com a ordem. Padrão da F26: botão e cartão com anel petro de 2 pt e respiro branco de 2 pt; campo com borda primary de 2 pt por dentro; botão de cabeçalho e aba com anel branco de 2 pt por dentro; selo branco sobre primary (5,41:1). Primary sobre petro não passa (≈ 2,2:1), por isso o selo não usa essa combinação.
- **Folha de foco da F27 (`F27-F`, `251:921`, criada em 2026-11-26):** cópias reais dos controles (não desenhos novos) com o anel que está nos frames: botão primário e secundário, campo de texto, alternância Ativo · Inativo, seletor segmentado, busca, cartão de serviço, cartão de peça, botão dentro do cartão de peça, cabeçalho (voltar), aba da navegação inferior e o link "Ver histórico desta peça". **Contraste do anel, calculado pela fórmula de luminância do WCAG 2.2 (critério 1.4.11, mínimo 3:1) com as cores dos nós:** anel petro sobre o fundo da tela 11,14:1; anel petro sobre o branco do cartão 12,12:1; anel branco sobre o cabeçalho petro 12,12:1; borda primary do campo sobre o fundo 4,97:1 e sobre o branco 5,41:1. O CRIVO reproduz essas cinco razões. A faixa branca do anel duplo não sustenta o contraste (branco sobre o fundo claro mal aparece): ela só separa o anel do controle; quem passa de 3:1 é a faixa petro.
- **Revisão do anel por imagem:** além de P1 e M5, revi os frames de lista e de formulário. **Achado:** o seletor Serviços/Peças (e o seletor do M1) **não tinha anel nem número de foco** em S1 a S5, S13 e P1 a P5 (11 frames). Corrigi: copiei o anel do seletor do M1, renumerei a ordem de foco e atualizei a anotação de cada frame. **Não refiz a medição de contraste dos anéis frame a frame**; vale a medição da folha F27-F, que usa as mesmas cores.
- **Cor não é o único sinal:** erro com ícone e texto; obrigatório com `*`; situação com texto.
- **Rótulos de leitor:** "Perfil do usuário, botão" é **rótulo proposto por mim** (o arquivo não nomeia o botão).
- **Risco para a implementação:** o cartão de peça traz a ação "Movimentar estoque" dentro dele. No app, a ação deve ser **irmã** do corpo do cartão, nunca botão dentro de botão.
- **Leitor de tela real (VoiceOver, TalkBack):** não testado.

## 9. Tokens e tipografia (contagem de 2026-11-24)

- **1.374 preenchimentos e traços sólidos visíveis, 1.374 ligados a variável (0 soltos).** Uma primeira contagem achou 2 soltos na Linha de movimentação, religados.
- **527 textos, 527 com estilo de texto.**
- `petro` (`1:13`) e `primary` (`1:29`) entram por variável. Único token novo: `color/text/placeholderError` (proposto, seção 6). O nome segue `<categoria>/<papel>/<estado>`.

## 10. Chaves de texto (i18n), proposta para a ORLA

Formato `area.componente.texto`. Exemplos: `catalogo.servicos.titulo`, `catalogo.servicos.vazio.titulo`, `catalogo.pecas.estoqueBaixo`, `catalogo.pecas.card.movimentar`, `catalogo.movimentacao.erro.saidaMaiorQueEstoque`, `catalogo.movimentacao.sucesso.registrada`. Valores em R$ e "1,5 hora" devem sair de `Intl` (pt-BR), não de texto fixo.

## 11. Dados fictícios

Tudo inventado; nenhum dado pessoal (clientes, telefones, CPF, placas, e-mails) nas telas. Peças e serviços de exemplo: Filtro de óleo (FO-1023), Pastilha de freio (PF-2045), Vela de ignição (VI-3310), Óleo 5W30 (OL-5030); Troca de óleo, Troca de correia dentada, Alinhamento e balanceamento, Revisão completa (R$ 1.234,50, trocado em 2026-11-26 de "Revisão de freios, R$ 150,00" para exibir um valor com separador de milhar). Números de OS `OS-0001` a `OS-0004` e datas de 18/11 a 24/11/2026 são inventados. **LGPD:** não há dado pessoal; base legal e retenção não se aplicam.

## 12. O que não consegui fazer ou verificar

- **Aprovação formal:** a aprovação com ressalvas de 2026-11-24 vem do briefing da revisão; não vi o registro original da pessoa. Está transcrita em `figma.md`.
- **Modo Present / clique real:** o MCP não o aciona; não percorri o clique. Vale o que li do grafo (seção 7). A pessoa precisa percorrer S3 → S1 → … no Present.
- **Leitor de tela real e link restrito à equipe:** não testados.
- **Instruções das ferramentas do Figma** (`get_figma_skill`, `skill://figma/figma-use/SKILL.md`): não consegui lê-las nesta sessão; trabalhei em passos pequenos, conferindo cada um por `get_screenshot` e por leitura de volta do arquivo.
- **Conferência visual:** vi por imagem P1, M5, S1, a folha F27-F e os frames de erro novos; as demais telas foram medidas por script.
- **Link da versão do arquivo:** o Figma não me devolveu um link de versão nomeada pelo MCP; está em `figma.md` o que consegui registrar e o que falta.
- **Frames de sucesso** de edição de serviço, cadastro e edição de peça: não existem (seção 4).
- **Contrato da F16:** não implementada; textos de erro 400 e 409 são suposição.
- **PRD da F27:** não encontrei arquivo no repositório (`docs/product/`); os critérios vieram do briefing.
- **Capturas no repositório:** não versionei PNG.

## 13. Próximo passo

1. **CRIVO** (etapa 2 de 2): reproduz as medições das seções 8 e 9 (texto, ícones e os anéis de foco da folha `F27-F`), confere o grafo de navegação (164 ligações) e os 7 frames novos.
2. **A pessoa:** percorre o protótipo em modo Present (S3 → S1 → …), salva uma versão nomeada do arquivo no Figma, aprova o token `placeholderError` e a mudança do botão do cabeçalho para 44 pt nas telas da F41/F28.
3. **ORLA** (F36): só inicia com o registro de `figma.md` completo (ADR-007); verifica `Intl.NumberFormat` pt-BR no Hermes (iOS e Android) e usa o handoff (componentes, chaves i18n, ação irmã no cartão de peça).
