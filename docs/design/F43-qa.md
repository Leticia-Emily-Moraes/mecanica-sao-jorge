# F43: QA do front mobile de Financeiro (CRIVO, 2026-12-28, quarta rodada)

A aprovação final é da pessoa responsável. **Ainda não está aprovada**: 25 critérios passaram, 4 têm parte não verificada (3, 18, 23, 28), nenhum falhou.
As rodadas anteriores estão no histórico do git deste arquivo.

## Como foi verificado

- iPhone 17 (simulador), iOS 26.5, Expo Go. Código em `9fc564e`.
- API Java e MySQL 8.4 em contêineres locais (22 migrations), dados fictícios, removidos ao fim.
- Testes `real-api`: telas do app em Jest (autenticação e navegação simuladas) chamando a API real por HTTP. Não são E2E em aparelho.
- No simulador, as telas foram abertas por link e por um atalho temporário de código, revertido antes do commit. Nada foi tocado nem rolado à mão.
- **As capturas foram interrompidas antes do fim**: outra sessão, de outro checkout, passou a usar os simuladores.
- Leitor de tela: só nomes, papéis e chamadas de anúncio nos testes. **VoiceOver não roda no simulador.**

## Critérios US-FIN-FRONT

`crivo`, `qa` e `real` são os arquivos `apps/mobile/src/qa/f43-crivo-real-api`, `f43-qa-real-api` e `f43-real-api`.
`r4` é `F43-capturas-qa/rodada-4/`; `r3` é `F43-capturas-qa/rodada-3/` (código anterior, mesma API).

| # | Critério | Resultado | Evidência | Não verificado |
|---|---|---|---|---|
| 1 | Lista de parcelas | Passou | `real`; `r4/parcelas.png` | |
| 2 | Status como a API devolve | Passou | `qa` (quatro status em texto); `r4/parcelas.png`, `r4/parcelas-pagas.png` | |
| 3 | Selo Atrasada | Não verificado em parte | `r4/parcelas.png`, `r4/inicio-atrasada.png`; `parcel-status-badge.test.tsx` | VoiceOver no Início e no Financeiro |
| 4 | Filtro ATRASADO | Passou | `real`: `GET /parcelas?status=ATRASADO&page=0&size=20` | |
| 5 | Pagamento integral | Passou | `qa`; `r4/parcelas-pagas.png` | |
| 6 | Parcial e depois integral | Passou | `qa` (Pendente, Parcial, Paga); `r4/parcelas-pagamento-registrado.png` | |
| 7 | Formas de pagamento | Passou | `qa`; `r4/pagamento-acima-do-saldo.png` (Pix com marca e fundo) | |
| 8 | Validação do pagamento | Passou | `qa` (`''`, `0`, `-10`, `abc`, data futura); `r4/pagamento-validacao.png` (foco no valor) | |
| 9 | 422 acima do saldo | Passou | `real`; `r4/pagamento-acima-do-saldo.png` | |
| 10 | Envio único | Passou | `qa` (toque duplo, um POST); `r4/pagamento-carregando.png` | Toque manual |
| 11 | Lançamentos por período | Passou | `real`, `crivo`; `r4/lancamentos.png` | |
| 12 | Filtro por tipo | Passou | `crivo`: filtro no servidor em várias páginas e com o período | |
| 13 | Origem do lançamento automático | Passou | `crivo`; `r3/detalhe-pagamento.png` | Captura nesta rodada |
| 14 | Período invertido | Passou | `real`; `r4/lancamentos-periodo-invertido.png` | |
| 15 | Lançamento manual | Passou | `crivo`: um POST, sem vínculo; 401 não grava; reenvio não duplica | |
| 16 | Validação do lançamento manual | Passou | `crivo`: 4 campos, 5 valores inválidos sem chamada, 12 recusas 400 | |
| 17 | Estados vazios | Passou | `qa`; `r4/lancamentos-vazio.png` | VoiceOver |
| 18 | Carregando | Não verificado em parte | `qa`; `entries-section.test.tsx` (anuncia na troca de filtro) | VoiceOver |
| 19 | Erro de conexão | Passou | `qa`, `crivo`; `r4/pagamento-erro-conexao.png`; resposta perdida, abaixo | VoiceOver |
| 20 | Erros tipados | Passou | 422 e 401 na API real; 409 em `payment-form.test.tsx` | 409 na API real |
| 21 | Sessão expirada | Passou | `real`, `qa`, `crivo` (401); `r3/sessao-expirada.png` | |
| 22 | Aba Financeiro | Passou | `r4/parcelas.png`; altura mínima 62 (`size.tabBar`) | |
| 23 | Acessibilidade | Não verificado em parte | Papéis e nomes nos testes; fonte ampliada na `r3` | VoiceOver, teclado externo, foco visível, ordem de foco, Android |
| 24 | Componentes base | Passou | Telas usam `components/ui` | |
| 25 | Camadas ADR-011 | Passou | Lint sem erro; fora de testes e `theme/`, `fetch` só em `services/`, sem hex, `fontSize` numérico ou espaçamento fixo no Financeiro | |
| 26 | i18n e Intl | Passou | `f43-spec.test.mjs`; `strings.test.ts` | |
| 27 | Sem armazenar nem logar | Passou | `SecureStore` só em `session-storage.ts`; nenhum `console`; log da API sem cliente, email, senha, JWT nem descrição | |
| 28 | Paridade com a F29 | Não verificado em parte | Pares abaixo, `F43-comparacao-f29.md`, `F43-divergencias-atual.md` | F29 sem aprovação; itens A sem aceite; FM e FD nesta rodada; Android |
| 29 | Testes de componente | Passou | 209 suítes, 1785 testes; backend 1128 | |

### Resposta perdida no pagamento (critérios 10 e 19)

Contêiner da API pausado durante o envio de R$ 40,00, despausado e acionado "Tentar novamente".
Obtido: um pagamento e uma linha em `financeiro`; log `resultado=registrado pagamentoId=4` e depois `resultado=repetido parcelaId=3 pagamentoId=4`.

## Achados

| Achado | Severidade | Situação |
|---|---|---|
| QA-12 título e campos cortados ao mudar o tamanho do texto com o app aberto | Baixa | Corrigido em `9fc564e`, com teste; **não reverificado no simulador** |
| QA-13 contraste do exemplo em campo com erro | Baixa | Corrigido; visto em `r4/pagamento-validacao.png`; FM3 não recapturado |

QA-12, para reverificar: abrir Financeiro; sem fechar o app, `xcrun simctl ui <udid> content_size accessibility-large`; voltar à tela. Esperado: título inteiro.

### Observações sem causa confirmada

- O Financeiro mostrou uma vez "Não foi possível carregar" logo após reabrir o Expo Go, sem requisição chegar à API; "Tentar novamente" resolveu. Não reproduzido.
- No pagamento, o teclado numérico cobre "Registrar pagamento" e "Cancelar" (`r4/pagamento-acima-do-saldo.png`). Não testei se rolar ou tocar fora o fecha.

## App ao lado do frame

| Frame F29 | App nesta rodada | Diferenças vistas (código em `F43-divergencias-atual.md`) |
|---|---|---|
| <img src="f43-capturas/fp1.png" width="260"> | <img src="F43-capturas-qa/rodada-4/parcelas.png" width="260"> | Cinco filtros contra dois; selo sem caixa alta; aba ativa branca, não coral |
| <img src="f43-capturas/fr1.png" width="260"> | <img src="F43-capturas-qa/rodada-4/pagamento-formulario.png" width="260"> | Destaque no saldo, não na parcela (R2); controle segmentado, não quatro botões (R3) |
| <img src="f43-capturas/fr5.png" width="260"> | <img src="F43-capturas-qa/rodada-4/pagamento-validacao.png" width="260"> | R2, R3; a captura também erra a data |
| <img src="f43-capturas/fr8.png" width="260"> | <img src="F43-capturas-qa/rodada-4/pagamento-acima-do-saldo.png" width="260"> | R2, R3 |
| <img src="f43-capturas/fr6.png" width="260"> | <img src="F43-capturas-qa/rodada-4/pagamento-carregando.png" width="260"> | "Cancelar" desabilitado do componente base (R12); fundo dos campos no envio (N7) |
| <img src="f43-capturas/fr4.png" width="260"> | <img src="F43-capturas-qa/rodada-4/pagamento-erro-conexao.png" width="260"> | R2, R3 |
| <img src="f43-capturas/fl1.png" width="260"> | <img src="F43-capturas-qa/rodada-4/lancamentos.png" width="260"> | Cartão maior |
| <img src="f43-capturas/fl5.png" width="260"> | <img src="F43-capturas-qa/rodada-4/lancamentos-periodo-invertido.png" width="260"> | "Novo lançamento" secundário porque a lista está vazia |

Sem frame comparado nesta rodada: `r4/lancamentos-vazio.png`, `r4/parcelas-pagas.png`, `r4/parcelas-pagamento-registrado.png`, `r4/inicio-atrasada.png`.

## Execução

| Comando (na raiz do projeto) | Saída |
|---|---|
| `apps/api/mvnw -f apps/api/pom.xml -B verify` | `Tests run: 1128, Failures: 0, Errors: 0, Skipped: 0`, `BUILD SUCCESS` |
| `npm --prefix apps/mobile test -- --testPathIgnorePatterns=real-api --silent` | `Test Suites: 209 passed`, `Tests: 1785 passed`; aviso de worker que não encerrou |
| `npm --prefix apps/mobile test -- src/qa/f43-real-api` | 8/8 (a primeira execução deu 7/8 por erro na minha carga de dados) |
| `npm --prefix apps/mobile test -- src/qa/f43-qa-real-api --verbose` | 17/17 |
| `npm --prefix apps/mobile test -- src/qa/f43-crivo-real-api --verbose` | 28/28 |
| `npm --prefix apps/mobile run typecheck` | sem erro |
| `npm --prefix apps/mobile run lint` | 0 erros, 50 avisos |
| `npm --prefix apps/mobile run format:check` | `All matched files use Prettier code style!` |
| `node --test docs/design/f43-spec.test.mjs docs/design/f43-divergencias.test.mjs docs/design/f43-comparacao.test.mjs` | `tests 21, pass 21, fail 0` |

Os testes `real-api` só rodam com um `qa-f43.local.json` (ignorado pelo git) e a carga de dados descrita no topo de cada arquivo; o CI não os executa.

## Riscos e pendências

- F29 sem aprovação; decisões D1 a D3 e o destino do F54 são da pessoa.
- LGPD: base legal e retenção de `financeiro.descricao` estão como "assumido, confirmar"; o texto livre pode citar pessoas.
- Sem cobertura: VoiceOver, teclado externo (`F43-roteiro-voiceover.md`), Android, aparelho físico, toque manual.
- Sem captura nesta rodada: novo lançamento (FM1 a FM6), detalhe, aviso de sucesso, sessão expirada, carregando e erro das listas, parcelas vazias.
