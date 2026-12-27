# F46 — QA do protótipo do Início (CRIVO, 2026-12-25, 3ª rodada)

Situação: **não aprovável por QA**. Há um defeito de desenho no A6 (QA-16), o modo Present não foi percorrido (sem ferramenta do Figma e sem navegador na sessão) e falta a aprovação da pessoa no papel de PO.

As capturas são imagens estáticas dos frames, exportadas pelo ESQUADRO. Elas provam o desenho do frame, não o clique nem o destino. Os links do Figma não foram abertos; ligações, componentes, medidas e anotações citados abaixo como "documento" foram lidos só pelo autor.

## Critérios

| US-INI-PROT | Resultado | Evidência |
|---|---|---|
| 01 estados | Passou | [A1 a A9](f46-capturas/01-estados-A1-A9.png): os quatro estados das duas seções. Ver QA-16 |
| 02 erro isolado | Parcial | A4 e A7: erro, "Tentar novamente" e a outra seção visível. Clique e uso da outra seção não verificados |
| 03 vazios | Passou | A8: 3 vagas Livre, barra toda livre e "Não há valores pendentes" |
| 04 ocupar | Não verificado no Present (parcial) | [O1 a O5](f46-capturas/02-ocupar-O1-O7.png) desenhados; destinos na seção 13 do documento |
| 05 liberar | Não verificado no Present (parcial) | [R1 a R3](f46-capturas/03-liberar-R1-R4.png) desenhados |
| 06 cancelar | Parcial | "Cancelar" visível; destinos só no documento; desativado em O4 e R2 (QA-06) |
| 07 cliente sem veículo | Parcial | [O2s](f46-capturas/08-O2s-adicionar-veiculo.png): explicação, três botões, sem confirmar. Cliques não verificados |
| 08 veículo em outra vaga | Parcial | O2v cita a Vaga 01. Vaga 02 Livre após cancelar: não clicado |
| 09 conflito | Parcial | O7: aviso e Vaga 02 com o Gol. Percurso não clicado |
| 10 falha ao salvar | Parcial | O6 e R4: "Tentar novamente", "Cancelar" e estado anterior no texto. Percurso não clicado |
| 11 ordem | Passou | A1: 05/11, 15/11, 20/11, 12/12 |
| 12 carregando mais | Passou | [L2](f46-capturas/07-L2-carregando-mais.png) |
| 13 erro na próxima página | Passou | [L3](f46-capturas/04-lista-longa-L1-L4.png): parcelas mantidas e "Tentar novamente" no fim |
| 14 tab bar | Passou | [T1 em cinza](f46-capturas/05-abas-T1-cinza.png): pílula e peso, anel, risco. Componente `376:10993` não inspecionado por mim |
| 15 texto além de cor | Passou | [Estados em cinza](f46-capturas/01-estados-A1-A9-cinza.png): situações escritas |
| 16 contraste e toque | Parcial | 14 pares recalculados pelo teste; alvos medidos só pelo autor |
| 17 leitor de tela e foco | Passou no texto | N1 a N3 copiadas no documento; nós do Figma não conferidos por mim |
| 18 aprovação | Falhou (pendente) | Seção 10 e `figma.md`: "pendente" |

## Achados abertos

| Id | Severidade | Achado | Reproduzir | Esperado / obtido |
|---|---|---|---|---|
| QA-01 | Alta (bloqueio) | Present não percorrido | Ler a seção 4 do documento | 7 roteiros clicados / só ligações lidas |
| QA-16 | Média | Barra de ocupação do A6 (`373:9735`) toda livre | Abrir o A6 e comparar a barra com o A1 | Vagas 01 e 03 escuras, como "2 de 3" / três segmentos `#8C8780` |
| QA-10 | Média | Escolha de veículo (O2) sem carregando, vazio e erro | Procurar esses estados na seção 3 | Quatro estados / só preenchido, sem veículo e veículo em outra vaga. F26 não cobre; PO decide |
| QA-12 | Média | Card desatualizado | Ler o "Fora do escopo" do card | Permitir "Adicionar veículo" / card proíbe cadastrar veículo no fluxo |
| QA-17 | Baixa | Critérios do documento de produto divergem do card | Comparar a seção F46 de `F46-F51-fluxo-menu-principal.md` com o card | Mesmos critérios / 7 no repositório e 18 no card, com ids iguais para cenários diferentes (ex.: 02) |
| QA-04 | Baixa | Aviso cobre a parcela de Roberto Alves | Abrir O5, O7 ou R3 | Linha legível / coberta |
| QA-06 | Baixa, decisão do PO | "Cancelar" desativado no envio | Abrir O4 ou R2 | "Qualquer passo" / não cancela |
| QA-07 | Baixa | Erro de salvar sempre culpa a internet | Abrir O6 ou R4 | Mensagem para 401 e 500 / não desenhada |
| QA-08 | Baixa | `276:4987` mantém a barra antiga | Abrir a captura de origem | Usar A1 como referência |
| QA-09 | Baixa | Commits em dois padrões e idiomas | `git log 8709a4f..HEAD` | Padrão da casa / tarefa 10 pede Conventional Commits |
| QA-13 | Baixa | "Adicionar veículo" sai do fluxo | No O2s, tocar no botão | Volta à F46 / frame F26 `106:2334`, outro cliente, seção não aprovada |
| QA-15 | Baixa | Foco visível só desenhado na tab bar | Procurar frame de foco de vaga ou botão | Foco definido / não há frame |

Fechados: QA-02, QA-03, QA-05, QA-11 (documentos usam F52 a F54; falta o PO confirmar que a F52 é o resumo) e QA-14 (captura 02 recomposta por colagem).

## Falta para a aprovação humana

1. Corrigir a barra do A6, reexportar a captura 01 (e a cinza) e retirar o `todo` do teste.
2. Percorrer os 7 roteiros no Present (tarefa 7).
3. Conferir no Figma N1 a N3, os alvos de toque e o componente de aba (tarefa 8).
4. PO decidir QA-06, QA-10, o retorno do cadastro (F53) e a F52; atualizar o card (QA-12).
5. PO aprovar; criar a versão nomeada; registrar papel, data, frames e versão em `figma.md` e na seção 10 (tarefa 9).

## Fora da F46

`node --test "docs/**/*.test.mjs"`: 216 testes, 206 passam, 2 falham (conferência F27 x F40 e conferência da F42), 8 todo. `npm --prefix apps/mobile test`: 68 falhas e 71 pulados; as 2 suítes que falham são `f36-*-real-api`, com `ECONNREFUSED 127.0.0.1:18090` (exigem a API no ar). API não executada: a branch não altera `apps/`.

Dado pessoal: a F46 não tem código, log nem permissão para testar; os frames usam dados fictícios.
