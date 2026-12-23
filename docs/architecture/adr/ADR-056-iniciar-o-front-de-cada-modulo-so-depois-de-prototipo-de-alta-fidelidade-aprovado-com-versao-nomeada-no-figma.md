---
status: proposto
date: 2026-12-22
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [ESQUADRO (registro da F27 em docs/design/figma.md)]
informed: [REGENTE, BUSSOLA, ORLA, CRIVO, PERGAMINHO]
---

# Iniciar o front de cada módulo só depois de protótipo de alta fidelidade aprovado, com data e versão nomeada do Figma registradas

Histórico de status:

* 2026-12-22: proposto (F27, revisão humana de 22/12, CARTOGRAFO), ramo `feat/f27-prototipo-de-alta-fidelidade-de-catalogo`. Número conferido com `git log --all --name-only -- docs/architecture/adr/`, `ls docs/architecture/adr/` e `git log --all -S'ADR-056'`: o maior em qualquer ramo local era 055 e nenhum texto cita 056.

Vínculos: F25, F26, F27, F28 e F34 (protótipos), F35 e F36 (fronts que dependem deles), F39 (wireframe), F41 e F45 (paridade). **Complementa sem alterar** o [ADR-014](ADR-014-adotar-referencia-figma-como-nova-identidade-visual.md) (aceito; classes de divergência e lista viva de nós aprovados). **Não altera** o [ADR-007](ADR-007-nao-expor-entidade-na-api-dto-e-convencao-de-nomes.md), que trata de DTO e nomes: os PRDs da F25 e da F26 e a seção F27 de `docs/design/figma.md` chamam esta regra de "ADR-007 do briefing", mas nenhum ADR do repositório a escrevia.

## Contexto e problema

O briefing da operação manda que o front de um módulo só comece depois da aprovação explícita do protótipo de alta fidelidade (gate da F36 sobre a F27). A regra só existia no briefing e em PRDs, citando um ADR-007 que trata de outro assunto. A F27 foi "aprovada com ressalvas em 2026-11-24" sem versão nomeada no Figma, com exceção da F39 aceita e com frames acrescentados depois (36 para 43). Qual é o gate, quem o abre, onde fica registrado e o que acontece com exceção e com frame alterado depois da aprovação?

## Fatores de decisão

* F1. Rastreabilidade: 100% dos fronts iniciados apontam para uma linha de aprovação com data, aprovador e link de versão nomeada.
* F2. Referência imutável: a paridade compara o código contra uma versão que não muda quando alguém edita o arquivo.
* F3. Custo: nenhuma ferramenta nova; um bloco de registro por módulo em `docs/design/figma.md`.
* F4. Exceção possível sem travar a trilha, desde que registrada com data, aprovador e consequência.
* F5. Coerência com a paridade do ADR-014: uma única linha de base por tela.

## Opções consideradas

* O1. Manter como está: regra só no briefing e nos PRDs, citando o ADR-007.
* O2. Gate por módulo com registro em `figma.md`, versão nomeada, exceção registrada e reaprovação por frame.
* O3. Gate rígido: front só com wireframe da F39 e protótipo aprovados, sem exceção.

## Resultado da decisão

Opção escolhida: **O2**, porque é a única que cumpre F1 a F5. O1 falha F1 e F2 (a F27 está aprovada sem versão nomeada e a referência é um ADR errado). O3 cumpre F1, F2 e F5, mas falha F4: a F39 não tem wireframe aprovado, então F35, F36 e as seguintes ficariam paradas sem prazo.

### Regras

1. **Gate.** O front de um módulo (F35 para Clientes e Veículos, F36 para Catálogo e Estoque, e os seguintes) só abre ramo de implementação de tela quando o registro de aprovação do protótipo do módulo em `docs/design/figma.md` tem: data, resultado (`aprovado` ou `aprovado com ressalvas`), aprovador, link da versão nomeada do arquivo, lista de seções e frames aprovados (ids) e o percurso em modo Present registrado pela pessoa. Contrato de API, hooks e testes que não desenham tela podem começar antes.
2. **Quem aprova.** Só a pessoa dona do produto. Nenhum agente registra aprovação por conta própria: o registro cita a origem (data e meio da decisão da pessoa). A versão nomeada é salva pela pessoa no histórico do Figma (o MCP não cria versão, conforme registro da F27), com o nome `<Fnn> aprovada [com ressalvas] AAAA-MM-DD`; isso funciona como assinatura.
3. **Ressalvas.** Cada ressalva tem dono e marca `bloqueia o front: sim/não`, decidida pela pessoa. Ressalva `sim` aberta mantém o gate fechado.
4. **Exceção.** Pular um pré-requisito (ex.: wireframe aprovado) exige linha "Exceção" no mesmo registro, com data, aprovador, o que foi pulado e a consequência. Caso registrado: F27, exceção da F39 aceita em 2026-11-24 ("se a F39 mudar a estrutura de alguma tela, os frames afetados são refeitos e a F36 usa a versão revisada"). A exceção não dispensa a regra 1.
5. **Frame alterado depois da aprovação.** Mudança visível em frame aprovado (estrutura, texto, estado, navegação, token) exige nova aprovação **só dos frames afetados**, com nova versão nomeada e linha nova no registro; a aprovação anterior continua válida para os demais. Frame novo que só acrescenta estado com componentes já aprovados entra pela mesma regra, mas a pessoa pode marcá-lo como não bloqueante (caso de S14 a S17 e P16 a P18 da F27). Anotação de acessibilidade sem mudança visível não exige reaprovação, mas é registrada.
6. **Front em andamento.** Se a regra 5 acontecer com o front já aberto, as telas afetadas param na versão anterior até a reaprovação; as demais seguem.
7. **Paridade.** A conferência Figma × código (F41, F45, classes de divergência do ADR-014) usa como referência a versão nomeada da regra 1 ou da regra 5, nunca o arquivo vivo. Divergência decidida "a favor do código" que altera o frame cai na regra 5; "real aceita por exceção" (ADR-014) não altera o frame e não reabre aprovação.

```mermaid
flowchart LR
  A[Protótipo pronto] --> B{Pessoa aprova?}
  B -- não --> A
  B -- sim --> C[Pessoa salva versão nomeada]
  C --> D[Registro em figma.md: data, aprovador, link, frames, ressalvas, exceções]
  D --> E{Ressalva bloqueante aberta?}
  E -- sim --> D
  E -- não --> F[Front do módulo inicia]
  F --> G{Frame aprovado mudou?}
  G -- sim --> H[Reaprovação dos frames afetados, nova versão]
  H --> F
  F --> I[Paridade contra a versão nomeada]
```

### Consequências

* Bom, porque a F36 passa a ter um gate verificável e a paridade ganha linha de base fixa.
* Bom, porque a exceção da F39 deixa de ser informal: tem data, consequência e dono.
* Ruim, porque o gate depende de ação manual da pessoa (versão nomeada e Present); hoje as duas estão pendentes na F27, então a **F36 não inicia telas** até elas fecharem.
* Ruim, porque cada mudança visível depois da aprovação custa uma rodada de revisão da pessoa.
* Neutro, porque F25 e F34, aprovadas antes deste ADR, não são reabertas; ganham versão nomeada só se forem alteradas.

### Modelo de ameaças e dado pessoal

* Repúdio ou falsificação: agente registra "aprovado" sem decisão da pessoa. Mitigação: regra 2 (só a pessoa cria a versão nomeada; o registro cita a origem); CRIVO confere o link.
* Adulteração da referência: frame editado depois da aprovação muda o que a paridade compara. Mitigação: regras 5 e 7.
* Dado pessoal: o registro identifica o aprovador pelo papel ("pessoa dona do produto") ou login do repositório, sem e-mail. Finalidade: prova de aprovação; base legal: legítimo interesse (LGPD art. 7, IX); retenção: enquanto o repositório existir. Links do Figma ficam restritos à equipe (F26, PRD).

### Confirmação

* CRIVO, antes do primeiro commit de tela de um módulo: o registro do módulo em `docs/design/figma.md` tem as 6 informações da regra 1 e nenhuma ressalva bloqueante aberta; o link de versão abre a versão nomeada (suposição a verificar: link de versão do Figma traz `version-id`).
* Descrição do PR de front cita a linha de aprovação e o nome da versão.
* Conferência de paridade (padrão F41/F45) declara a versão nomeada usada.
* `git grep -n "ADR-007" docs/product docs/design` deixa de apontar para a regra de protótipo em documento novo (os antigos ficam como histórico).

## Prós e contras das opções

### O1. Manter como está

* Bom, porque custo zero agora.
* Ruim, porque a regra aponta para um ADR que diz outra coisa (F1) e não há referência imutável (F2).
* Ruim, porque exceção e frame alterado ficam sem regra; cada feature decide de um jeito.

### O2. Gate com registro, versão nomeada e reaprovação por frame (escolhida)

* Bom, porque cumpre F1 a F5 só com o `figma.md` e o histórico do Figma (F3).
* Neutro, porque formaliza o que a F25 (cenário "Aprovação explícita") e a F27 já faziam.
* Ruim, porque depende de duas ações manuais da pessoa por aprovação e de uma por reaprovação.

### O3. Gate rígido, sem exceção

* Bom, porque elimina o risco de refazer frames quando a F39 for aprovada.
* Ruim, porque trava F35, F36 e seguintes até a F39, sem prazo (F4).
* Ruim, porque contradiz a exceção já aceita em 2026-11-24 para a F27.

## Mais informações

* Registro de referência: `docs/design/figma.md`, seção "F27 · Registro de aprovação e ajustes da revisão".
* Não achei no repositório: o texto do briefing com a regra de paridade Figma × código (uso o que o ADR-014 e a F41/F45 aplicam); o PRD da F36 (só `docs/product/F36-recebido-da-F17-pecas-listar.md`); o registro original da aprovação de 2026-11-24 (o `figma.md` diz que vem do briefing da revisão); registro de exceção da F39 com data para a F26.
* Pendências: aceite da pessoa; versão nomeada e percurso Present da F27; decisão se M5 (409 no frame) muda para o 400 `ESTOQUE_INSUFICIENTE` do ADR-055 pela regra 5.
* Revisitar quando a F39 for aprovada (aplicar a regra 4 aos frames afetados) ou quando houver mais de uma pessoa aprovadora.
