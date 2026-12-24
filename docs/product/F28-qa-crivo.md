# F28: QA do CRIVO

## Rodada 3 (2026-12-24, commit avaliado 156ece4)

**A aprovação é da pessoa.** Resultado: 10 critérios passam, 10 parciais, 3 falham.

**Bloqueio:** sem ferramentas do Figma na sessão. A evidência são as 93 capturas geradas pelo ESQUADRO (`docs/design/f28-capturas/`), todas abertas, mais os documentos e testes. Não é conferência independente no arquivo. Não verificados: cliques e percurso em Present, instâncias e detach, variáveis vinculadas, anotações de `aria-live` e i18n, ordem de foco, leitor de tela, área de toque. Capturas de frames altos estão reduzidas a 1024 px de altura.

### Critérios

| # | Resultado | Evidência |
|---|---|---|
| 1 | Passou | 93 capturas; petro e primary medidos no pixel. Vínculo de variável não verificado |
| 2 | Falhou | M2, M3; catálogo vazio sem frame em D9 e D14 |
| 3 | Passou | O2, O5 ("Limpar filtro"), O7 ("Limpar busca") |
| 4 | Passou | T8, T13 |
| 5 | Passou | T2, D6, D7, D17, D24, D29 |
| 6 | Parcial | T3, T9, D24 conferidos; efeito de "Voltar" não clicável |
| 7 | Parcial | Percurso não verificável; ligações para X1 (M7) |
| 8 | Parcial | N5 e D15 coerentes; clique não verificado |
| 9 | Passou | N2, N11, N12: mensagem por campo, contagem variável, foco no primeiro inválido |
| 10 | Passou | D13: valores exatos |
| 11 | Passou | D12: erro em texto, total não negativo (ver M1) |
| 12 | Parcial | D10 confere; decisão da pessoa sobre "Ver parcelas" pendente |
| 13 | Passou | D1, D4, D8, D15, D16, D25 a D28, D30 |
| 14 | Parcial | P16 PARCIAL "falta R$ 60,00", P10 e P18 PAGO; ponto de retorno e anúncio não verificados (M5, M6) |
| 15 | Parcial | P13, P19: erro por campo, foco e "Cancelar"; "nada registrado" não verificável |
| 16 | Parcial | Mesmo layout em F29-secao; instância e detach não verificáveis; mestre provisório (D1) |
| 17 | Parcial | Foco visto só em O14, O15 e campos inválidos; contraste é medição do ESQUADRO; toque não verificado |
| 18 | Parcial | Anotações não verificáveis; faltam estados de sucesso (M4) |
| 19 | Parcial | Formatos de moeda e data corretos; status sem chave (B3); anotações não verificáveis |
| 20 | Passou | 93 capturas e F29: dados fictícios, sem telefone, CPF ou e-mail |
| 21 | Falhou | Sem aprovação da pessoa |
| 22 | Passou | Entrega não aprovada; `git ls-files apps/mobile \| grep -iE "ordem\|ordens\|parcela\|pagamento"` vazio |
| 23 | Falhou | PRD da F39, seção 12: aprovação não registrada |

PRD: US-24 parcial (PAGO sem botão em D6 e D10; retorno não verificado). US-25: mestre da F29 só provisório.

### Achados

| Id | Sev. | Achado | Passos (abrir a captura) | Esperado | Obtido |
|---|---|---|---|---|---|
| A1 | Alta | Protótipo sem a F39 aprovada | PRD da F39, seção 12 | "Aprovado" | "não registrada" |
| M1 | Média | Desconto some no erro | D11, depois D12 (OS #0207) | Desconto R$ 30,00, total R$ 455,00 (banner: "o total não muda") | Desconto R$ 0,00, total R$ 485,00 |
| M2 | Média | Parcelas como tela avulsa | P3, P4, P5 | Seção dentro do detalhe (decisão 1 do design) | Telas "Parcelas"; carregando e erro da seção não desenhados no detalhe |
| M3 | Média | Estados de envio ausentes | T3, T9, D5, P2 | Salvando (e erro no cancelamento) | Sem salvando em T3, T9, D5, P2; sem erro em T3, T9 |
| M4 | Média | Sem resultado de sucesso anunciado | Procurar o frame posterior a: adicionar serviço, adicionar peça, remover item, salvar desconto, gerar parcelas, cancelar, entregar | Confirmação | Não há (só o aviso permanente de status) |
| M5 | Média | Pagamento parcial se perde no roteiro | P16, depois P18 (passo 9) | Parcela 1 PARCIAL, recebido R$ 140,00 | Parcela 1 PENDENTE com R$ 0,00, recebido R$ 100,00 |
| M6 | Média | Retorno não cai na seção de parcelas | Documento de design, seção 7 (relato, não testado) | Seção de parcelas visível | Figma não rola até ela |
| M7 | Média | Botões levam a X1 | Documento de design, seção 7 (relato) e X1 | Destino real | "Fora do roteiro" |
| M8 | Média | Previsão de entrega some do detalhe | D1, D4, D6, D7, D10, D13, D16, D17, D24 a D29 | Previsão visível (obrigatória na abertura) | Só D15 e D30 |
| M9 | Média | LGPD: motivo (texto livre) e data do cancelamento | D7, D17, D24; PRD, seção 10; migrations | Coluna, base legal e retenção | Nenhuma das três |
| B1 | Baixa | "R$" separa do número | D5, D11, D22, D23, P7, P10, P16, P18, P23 | Espaço não separável | Quebra de linha |
| B2 | Baixa | Erro de remoção incompleto | Comparar D8 com D1 | "Tentar novamente" (US-02), "Editar" do desconto, título "Parcelas" | Ausentes |
| B3 | Baixa | Status sem chave e rótulo Pix | P6 a P9, P13, P15, P19, P20, P22 | Chave i18n; "PIX" (premissa 9) | "Atrasada", "Pendente", "Parcial" sem chave; "Pix" |
| B4 | Baixa | Dados inconsistentes | D6, D7 com O5, D13 com O9, N5 | Mesma base em todas as telas | D6 vence 05/10/2026 em OS aberta em 05/11/2026; #0203 cancelada e O5 sem canceladas; #0213 fora de O9; #0211 em nenhuma lista |
| B5 | Baixa | Aba ativa e esqueleto fora dos tokens | O1; D2, N8, P4; identidade-visual.md | Aba em primary; esqueleto visível | #EE8279 (primary sobre petro dá 2,2:1: atualizar o documento); #F1F5F9 sobre #F7F5F2 |
| B6 | Baixa | Dado inválido sem frame | D9, D14, P2, D11 | Quantidade 0, parcelas 0, data passada, desconto negativo | Não desenhados |

Permissão: não há frame de 401, 403 ou sessão expirada (os perfis têm o mesmo acesso). Log: não há código de produto nesta feature.

### Rodada 2: situação

Corrigidos: A4, M1, M2, M6, B1, B2, B4, B5. Abertos: A1, A2 (mestre provisório, D1), M4 (agora M9), B3 (D4). Parcial: M3 (anel visto em O14 e O15; Present não). Não verificáveis: A3, M5.

### Frames (93)

| Frames | Resultado |
|---|---|
| O1 a O4, O6 a O8, O10 a O15; N1 a N4, N6, N7, N9 a N12; D3, D15, D18 a D21, D30; T1, T2, T4 a T8, T10 a T13; P11, P12, P14, P17, P21; X1 | Sem achado visual |
| O5, O9, N5 | B4 |
| D1, D4, D10, D16, D25 a D29 | M8 |
| D2, N8 | B5 |
| D5 | M3, B1 |
| D6, D13 | M8, B4 |
| D7 | M8, M9, B4 |
| D8 | B2 |
| D9, D14 | catálogo vazio (crit. 2), B6 |
| D11 | M1, B1, B6 |
| D12 | M1 |
| D17, D24 | M8, M9 |
| D22, D23 | B1 |
| T3, T9 | M3 |
| P2 | M3, B6 |
| P3, P5 | M2 |
| P4 | M2, B5 |
| P6, P8, P9, P13, P15, P19, P20, P22 | B3 |
| P7 | B1, B3 |
| P10, P18, P23 | B1 |
| P16 | M5, B1 |

M4, M6 e M7 são de fluxo; B5 (aba) vale para todo frame com barra inferior.

### Testes

`docs/design/f28-capturas.test.mjs` (novo): 93 capturas, petro, primary, aba ativa, carregando sem primary; 2 lacunas em `todo`. Em `f28-crivo-conformidade.test.mjs`, três `todo` resolvidos viraram regressão. Sem cobertura: navegação, componentes, variáveis, anotações, leitor de tela. Sem regra de produto, não há unitário, integração nem ponta a ponta desta feature.

```
$ node --test docs/design/f28-crivo-conformidade.test.mjs docs/design/f28-capturas.test.mjs
ℹ tests 33
ℹ pass 30
ℹ fail 0
ℹ skipped 0
ℹ todo 3

$ node --test "docs/**/*.test.mjs"
ℹ tests 160
ℹ pass 156
ℹ fail 1
ℹ todo 3
✖ should list as nonexistent only the files proposed as new when reading verdicts   (conferência F27 x F40, fora da F28)
✖ should have an i18n key when the payment summary shows the parcel status          (todo)
✖ should label PIX as the PRD premise 9 does when the payment methods are listed    (todo)
✖ should have an interface text when installments are weekly                        (todo, aguarda a D4)
```

## Rodada 2 (2026-12-24, commit avaliado 3b6cf20)

**Veredito: não apresentar para aprovação.** Sem ferramentas do Figma na sessão: **0 de 64 frames abertos ou capturados**, modo Present e leitor de tela não testados. O que segue vem de documentos, migrations e testes. O que é "documentado" é relato do ESQUADRO, não conferência.

### Critérios

| # | Resultado | Evidência |
|---|---|---|
| 1 | Não verificado | Inventário lista os grupos, incl. D14; tokens só por relato |
| 2 | Falhou (inventário) | D9, D14 e D11 sem carregando e erro; pagamento usa P13 (validação) como "vazio" |
| 3 | Não verificado; texto diverge | O5 e O7 listados; ação do filtro é "Ver todas as OS", o PRD pede "Limpar filtro" |
| 4 | Não verificado | T8 listado |
| 5 | Não verificado | T2, D6, D7, D17 listados |
| 6 | Não verificado | T3 confirma a OS #0207 e abre D7, da OS #0203 |
| 7 | Falhou (documentado) | Seção 7: destinos de outra OS, cartões e botões sem ligação |
| 8 | Não verificado | Fluxo N7→D15 documentado; D15 abre serviço e status de outras OS |
| 9 | Não verificado; lacuna de borda | N2 listado; sem texto para cliente vazio e previsão vazia |
| 10 | Não verificado | 120 + 90 − 10 = 200 confere como conta; D13 não lido |
| 11 | Não verificado | D12 listado |
| 12 | Não verificado; decisão pendente | P12 e D10 listados |
| 13 | Não verificado | Chave os.detalhe.parcelas.aviso existe |
| 14 | Não verificado | P14 a P18 listados; retorno vai à lista de parcelas, o US-14a pede o detalhe |
| 15 | Não verificado | P13 e P19 listados |
| 16 | Falhou | Mestre 184:3835 na seção da F28; não há frame da F29 |
| 17 | Não verificado | Razões documentadas recalculadas; camada de foco oculta |
| 18 | Não verificado | Relato: 64 anotações com aria-live |
| 19 | Falhou | Anotações citam só as chaves principais |
| 20 | Não verificado nos frames | Documentos sem e-mail, CPF ou telefone (teste) |
| 21 | Falhou | Sem aprovação da pessoa |
| 22 | Passou | Entrega não aprovada; apps/mobile/app não tem rota de OS |
| 23 | Falhou | PRD da F39, seção 12: "Aprovação: não registrada" |

PRD: US-24 não verificado; US-25 manda não apresentar a F28 sem o mestre da F29.

### Achados

| Id | Sev. | Achado | Passos | Esperado | Obtido |
|---|---|---|---|---|---|
| A1 | Alta | Desenho sem F39 aprovada | PRD da F39, seção 12 | Linha "Aprovado" | "não registrada" |
| A2 | Alta | Sem mestre da F29 | Doc F28, seções 4 e 6 | Instância de mestre da F29 | Mestre provisório na F28 |
| A3 | Alta | Navegação troca de OS | Present: T3 (#0207), "Confirmar" | Detalhe da #0207 cancelada | D7, da #0203 (seção 7; também P12→P6, D4/D15→D9, D15→T8) |
| A4 | Alta | Sem frame de transição para EM_ANALISE, AGUARDANDO_PECA e FINALIZADA | D16 ou D10, "Alterar status" | Só as opções válidas | Sem ligação; inventário só tem ABERTA, em andamento e terminal |
| M1 | Média | Sem mensagem para cliente vazio e previsão vazia | N7, "Abrir OS" sem preencher | Mensagem própria em cada campo | Dicionário não tem; vai a N2, com "anterior a hoje" |
| M2 | Média | Estados ausentes (crit. 2) | Ler inventário | Carregando e erro em D9, D11, D14 | Não listados |
| M3 | Média | Foco não aparece em Present | Present, seção 8 | Foco visível em cada controle | Camada oculta; anel petro sobre superfície petro daria 1,00:1 (cálculo, a conferir na barra inferior) |
| M4 | Média | Motivo e data do cancelamento sem coluna; motivo não pedido no PRD | V2 e V11, ordens_servico; T3, D7 | Coletar o mínimo, com coluna e base legal | Sem colunas; ajuda diz "Você informa o motivo", rótulo diz "(opcional)"; sem texto para motivo vazio |
| M5 | Média | Chaves incompletas nos frames | Ler anotações | Chave por texto | Só as principais |
| M6 | Média, corrigido | Teste do CRIVO lia a seção 11 da F39, não a 12 | Registrar "Aprovado" na seção 12 | Teste detecta | Não detectava; corrigido, com teste de regressão |
| B1 | Baixa | Ação do filtro sem o texto do PRD | O5 | "Limpar filtro" | "Ver todas as OS" |
| B2 | Baixa | Sem chave de "Cancelar" no pagamento (US-24) | Dicionário | financeiro.pagamento.cancelar | Ausente; conferir no P6 |
| B3 | Baixa | Geração só mensal (F21 prevê semanal; D4 aberta) | P2 | Escolha de periodicidade | Só "Vencimentos mensais" |
| B4 | Baixa | "Corrija os 3 campos" sem plural variável | N2 com 1 erro | Contagem correta | Texto fixo com 3 |
| B5 | Baixa | PRD da F28 aponta a aprovação da F39 na seção 11 | PRD F28, seção 9 e US-23 | Seção 12 | Seção 11 |

Fora da F28: 2 suítes src/qa/f36-*real-api falham (fetch failed) quando existe qa-f36.local.json e a API não responde; docs/design/f27-frames/conferencia-f40.test.mjs falha 1 teste.

### Frames

| Código | Tela | Link | CRIVO |
|---|---|---|---|
| O1 | preenchida | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=172-2928 | não conferido |
| O2 | vazio (nenhuma OS) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=175-2996 | não conferido |
| O3 | carregando | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=175-3120 | não conferido |
| O4 | erro ao carregar | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=175-3238 | não conferido |
| O5 | filtro sem resultado (Cancelada) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=175-3367 | não conferido |
| O6 | filtrada Em andamento | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=310-6042 | não conferido |
| O7 | busca sem resultado, com "Limpar busca" | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-6794 | não conferido |
| O8 | filtro Em andamento depois da mudança de status | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7535 | não conferido |
| O9 | filtrada Entregue | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7647 | não conferido |
| N7 | vazio (formulário antes do preenchimento) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-6467 | não conferido |
| N8 | carregando clientes e veículos | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-6636 | não conferido |
| N9 | erro ao carregar clientes e veículos | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-6666 | não conferido |
| N10 | cliente escolhido, falta o veículo | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-6553 | não conferido |
| N1 | preenchido | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=177-3397 | não conferido |
| N2 | validação (3 campos) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=177-3549 | não conferido |
| N3 | salvando | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=177-3706 | não conferido |
| N4 | erro ao salvar | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=177-3855 | não conferido |
| N5 | sucesso | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=177-4007 | não conferido |
| N6 | cliente sem veículo | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=177-4153 | não conferido |
| D1 | preenchido (em andamento) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=179-3257 | não conferido |
| D4 | vazio (aberta, sem itens) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=179-3487 | não conferido |
| D6 | entregue (somente leitura) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=179-3655 | não conferido |
| D7 | cancelada (somente leitura) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=179-3845 | não conferido |
| D2 | carregando | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=181-3392 | não conferido |
| D3 | erro ao carregar | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=181-3525 | não conferido |
| D5 | remover item (confirmação) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=181-3664 | não conferido |
| D8 | erro ao remover item | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=181-3732 | não conferido |
| D9 | adicionar serviço | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=181-3796 | não conferido |
| D14 | adicionar peça, com quantidade | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7056 | não conferido |
| D10 | finalizada (3 parcelas) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=225-5316 | não conferido |
| D11 | editar desconto | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=226-5374 | não conferido |
| D12 | desconto inválido | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=226-5437 | não conferido |
| D13 | exemplo de totais | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=226-5496 | não conferido |
| D15 | nova OS aberta (#0211) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-6710 | não conferido |
| D16 | depois de abrir a análise | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7338 | não conferido |
| D17 | cancelada quando estava aberta | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7428 | não conferido |
| T1 | escolher próximo (em andamento) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-3644 | não conferido |
| T8 | OS aberta: só EM ANÁLISE e CANCELADA | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7217 | não conferido |
| T9 | cancelar OS aberta (Confirmar e Voltar) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7287 | não conferido |
| T2 | OS em status final | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-3800 | não conferido |
| T3 | cancelar OS (confirmação com motivo) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-3935 | não conferido |
| T4 | salvando | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-4077 | não conferido |
| T5 | erro ao salvar | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-4235 | não conferido |
| T6 | sucesso (detalhe após alterar) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-4396 | não conferido |
| T7 | matriz de transições (referência provisória, não é tela do app) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=182-4468 | não conferido |
| P1 | lista preenchida (OS #0204) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-3819 | não conferido |
| P2 | gerar parcelas | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-3944 | não conferido |
| P3 | vazio (sem parcelamento) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4096 | não conferido |
| P4 | carregando | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4135 | não conferido |
| P5 | erro ao carregar | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4161 | não conferido |
| P6 | registrar pagamento, preenchido | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4192 | não conferido |
| P7 | valor acima do saldo (regra provisória, D5) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4342 | não conferido |
| P8 | registrando | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4500 | não conferido |
| P9 | erro ao registrar | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4653 | não conferido |
| P11 | erro ao gerar parcelas | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4808 | não conferido |
| P10 | pagamento registrado (PAGO) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=185-4965 | não conferido |
| P12 | parcelas da OS finalizada (3 parcelas) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=225-5413 | não conferido |
| P13 | valor vazio e sem forma | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=227-5437 | não conferido |
| P19 | valor zero | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=315-7752 | não conferido |
| P14 | 2 parcelas de R$ 100,00 pendentes (OS #0205) | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=310-6181 | não conferido |
| P15 | registrar R$ 40,00 | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=310-6281 | não conferido |
| P16 | resultado PARCIAL, saldo R$ 60,00 | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=310-6397 | não conferido |
| P17 | registrar R$ 100,00 na parcela 2 | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=310-6339 | não conferido |
| P18 | resultado PAGO, saldo R$ 0,00 | https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=310-6465 | não conferido |

## Rodada 1 (commit 8a7df68)

Não apresentar. Achados A1, A2, M1 a M5, B1 e B2 daquela rodada; o ESQUADRO respondeu na seção 0 do documento de design. Detalhe no histórico do git.
