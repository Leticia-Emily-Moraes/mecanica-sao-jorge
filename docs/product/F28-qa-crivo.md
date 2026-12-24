# F28: QA do CRIVO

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
