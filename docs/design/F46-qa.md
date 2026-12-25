# F46 — QA do protótipo do Início (CRIVO, 2026-12-25)

Situação: **não aprovável por QA**. O modo Present não foi percorrido (sem ferramenta do Figma e sem navegador na sessão) e falta a aprovação da pessoa no papel de PO.

As capturas são imagens estáticas dos frames, exportadas pelo ESQUADRO. Elas provam o desenho do frame, não o clique nem o destino. Os recortes `qa-*` saem de `01-estados-A1-A9.png`.

## Critérios

| US-INI-PROT | Resultado | Evidência |
|---|---|---|
| 01 estados | Passou | [A1 a A9](f46-capturas/01-estados-A1-A9.png): A1, A2, A3, A4 (Garagem); A1, A5, A6, A7 (Pagamentos) |
| 02 erro isolado | Parcial | [A4](f46-capturas/qa-a4.png) e [A7](f46-capturas/qa-a7.png) mostram erro, "Tentar novamente" e a outra seção. Uso da outra seção e clique não verificados |
| 03 vazios | Passou | [A8](f46-capturas/qa-a8.png): 3 vagas Livre e "Não há valores pendentes". [A3](f46-capturas/qa-a3.png): só a Garagem vazia |
| 04 ocupar | Não verificado no Present | [O1 a O5](f46-capturas/02-ocupar-O1-O7.png): O5 mostra a Vaga 02 com o Onix escolhido |
| 05 liberar | Não verificado no Present | [R1 a R3](f46-capturas/03-liberar-R1-R4.png): R3 mostra a Vaga 01 Livre |
| 06 cancelar | Não verificado no Present | Botão visível nos frames; destinos só na seção 4 do documento (leitura do autor) |
| 07 cliente sem veículo | Parcial | O2s: explicação, "Escolher outro cliente", nenhum botão de confirmar. Retorno não clicado |
| 08 veículo em outra vaga | Parcial | O2v cita a Vaga 01. A Vaga 02 continuar Livre depende de cancelar, não clicado |
| 09 conflito | Parcial | O7: aviso e Vaga 02 com o Gol. Percurso não clicado |
| 10 falha ao salvar | Parcial | O6 e R4: "Tentar novamente", "Cancelar" e texto do estado anterior. Percurso não clicado |
| 11 ordem | Passou | A1 e [origem](f46-capturas/06-origem-276-4987.png): 05/11, 15/11, 20/11, 12/12 |
| 12 carregando mais | Passou | [L2](f46-capturas/07-L2-carregando-mais.png) |
| 13 erro na próxima página | Passou | [L3](f46-capturas/04-lista-longa-L1-L4.png): parcelas mantidas e "Tentar novamente" no fim |
| 14 tab bar | Passou | [T1 em cinza](f46-capturas/05-abas-T1-cinza.png): pílula e peso, anel, risco. Pixels da captura: pílula `#FFFFFF` sobre barra `#1E3A3F`. Componente não inspecionado no Figma |
| 15 texto além de cor | Passou | [Estados em cinza](f46-capturas/01-estados-A1-A9-cinza.png): Ocupada, Livre, Atrasado, Parcial, Pendente escritos |
| 16 contraste e toque | Parcial | 14 pares recalculados pelo teste. Alvos de 44 × 44 só declarados no documento |
| 17 leitor de tela e foco | Não verificado | Não há captura nem transcrição de N1 a N3; a seção 8 traz só um resumo |
| 18 aprovação | Falhou (pendente) | Seção 10: "Pendente" |

## Achados

| Id | Severidade | Achado | Reproduzir | Esperado / obtido |
|---|---|---|---|---|
| QA-01 | Alta (bloqueio) | Present não percorrido | Ler a seção 4 do documento | 7 roteiros clicados / só ligações lidas pelo autor |
| QA-02 | Média | Anotações de acessibilidade fora do repositório | Procurar N1 a N3 em `f46-capturas/` | Nome e ordem de foco por controle / resumo |
| QA-03 | Média, corrigido | O teste exigia "Pendente" e quebraria ao registrar a aprovação | Ver `f46-prototipo.test.mjs` antes deste QA | Aceitar aprovação completa / só aceitava pendente |
| QA-04 | Baixa | Aviso de sucesso ou conflito cobre a parcela de Roberto Alves | Abrir O5, O7 ou R3 | Linha legível e alcançável / coberta. F50 deve reservar o espaço |
| QA-05 | Baixa | Destino de "Escolher outro cliente" (O2s) não está na tabela da seção 4 | Ler "Cancelar e voltar" | Destino O1 registrado / só "Voltar" registrado |
| QA-06 | Baixa, decisão do PO | "Cancelar" desativado em O4 e R2 | Abrir O4 ou R2 | O critério 6 diz "qualquer passo" / não cancela durante o envio |
| QA-07 | Baixa | Erro de salvar sempre culpa a internet | Abrir O6 ou R4 | Para 401 ou 500, outra mensagem / não desenhado. Tratar na F50 |
| QA-08 | Baixa | `276:4987` mantém a barra antiga (pílula 1,54:1) | Abrir a captura de origem | Usar A1 como referência |
| QA-09 | Baixa | Commits do ESQUADRO em inglês (Conventional Commits, tarefa 10), diferente do padrão da casa | `git log` | Sem ação: não reescrever histórico |

Dado pessoal: os frames usam nomes, placas e telefones declarados fictícios; o telefone só aparece em O1 (C01). A F46 não tem código, log nem permissão para testar.

768 e 1280: fora da F46; o PO pode mudar.

## Card fora da F46 (3 falhas e 7 erros da API)

`verify` sem `clean` nesta máquina: 868 testes de integração, 2 falhas e 7 erros. `target/classes/db/migration` tinha V17 a V19, que não existem em `src/` desta branch. `clean verify`: 577 unitários e 868 de integração, 0 falhas e 0 erros.

Não confirmei que a terceira falha vista na revisão tem a mesma causa. Texto sugerido para o card: "Reproduzir as 3 falhas e 7 erros da API com `clean verify`; se sumirem, documentar no README que se usa `clean` ao trocar de branch".

## Outros testes que falham (fora da F46)

`node --test "docs/**/*.test.mjs"`: conferência F27 x F40 (`ui/list-card` citado como inexistente) e conferência da F42 (`InlineNotice`). Cabe um card.
