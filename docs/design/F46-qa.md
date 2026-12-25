# F46 — QA do protótipo do Início (CRIVO, 2026-12-25, 2ª rodada)

Situação: **não aprovável por QA**. O modo Present não foi percorrido (sem ferramenta do Figma e sem navegador na sessão) e falta a aprovação da pessoa no papel de PO.

As capturas são imagens estáticas dos frames, exportadas pelo ESQUADRO. Elas provam o desenho do frame, não o clique nem o destino. Os links do Figma não foram abertos; os ids citados no relatório do ESQUADRO conferem com a seção 3 do documento. Os recortes `qa-*` saem de `01-estados-A1-A9.png`.

## Critérios

| US-INI-PROT | Resultado | Evidência |
|---|---|---|
| 01 estados | Passou | [A1 a A9](f46-capturas/01-estados-A1-A9.png): A1 a A4 (Garagem); A1, A5 a A7 (Pagamentos) |
| 02 erro isolado | Parcial | [A4](f46-capturas/qa-a4.png) e [A7](f46-capturas/qa-a7.png): erro, "Tentar novamente" e a outra seção visível. Uso da outra seção e clique não verificados |
| 03 vazios | Passou | [A8](f46-capturas/qa-a8.png): 3 vagas Livre e "Não há valores pendentes" |
| 04 ocupar | Parcial | [O1 a O5](f46-capturas/02-ocupar-O1-O7.png) desenhados; percurso no Present não verificado |
| 05 liberar | Parcial | [R1 a R3](f46-capturas/03-liberar-R1-R4.png) desenhados; percurso no Present não verificado |
| 06 cancelar | Parcial | "Cancelar" visível nos frames; destinos lidos só pelo autor. Ver QA-06 e QA-13 |
| 07 cliente sem veículo | Parcial | [O2s](f46-capturas/08-O2s-adicionar-veiculo.png): explicação, "Adicionar veículo", "Escolher outro cliente", "Cancelar", sem confirmar. Nome e ordem de foco na seção 8. Cliques não verificados |
| 08 veículo em outra vaga | Parcial | O2v cita a Vaga 01. Vaga 02 Livre após cancelar: não clicado |
| 09 conflito | Parcial | O7: aviso e Vaga 02 com o Gol. Percurso não clicado |
| 10 falha ao salvar | Parcial | O6 e R4: "Tentar novamente", "Cancelar" e estado anterior no texto. Percurso não clicado |
| 11 ordem | Passou | A1 e [origem](f46-capturas/06-origem-276-4987.png): 05/11, 15/11, 20/11, 12/12 |
| 12 carregando mais | Passou | [L2](f46-capturas/07-L2-carregando-mais.png) |
| 13 erro na próxima página | Passou | [L3](f46-capturas/04-lista-longa-L1-L4.png): parcelas mantidas e "Tentar novamente" no fim |
| 14 tab bar | Passou | [T1 em cinza](f46-capturas/05-abas-T1-cinza.png): pílula e peso, anel, risco. Componente não inspecionado no Figma |
| 15 texto além de cor | Passou | [Estados em cinza](f46-capturas/01-estados-A1-A9-cinza.png): Ocupada, Livre, Atrasado, Parcial, Pendente escritos |
| 16 contraste e toque | Parcial | 14 pares recalculados pelo teste. Área de 44 × 44 de Perfil e Voltar não aparece em captura |
| 17 leitor de tela e foco | Passou (no texto) | Seção 8: N1 a N3 copiadas; dois testes cobrem diálogo e anúncios. Nós `378:9896` a `378:9902` não conferidos |
| 18 aprovação | Falhou (pendente) | Seção 10 e `figma.md`: "pendente" |

## Achados abertos

| Id | Severidade | Achado | Reproduzir | Esperado / obtido |
|---|---|---|---|---|
| QA-01 | Alta (bloqueio) | Present não percorrido | Ler a seção 4 do documento | 7 roteiros clicados / só ligações lidas pelo autor |
| QA-10 | Média | Escolher cliente e veículo sem carregando, vazio e erro | Procurar esses estados de O1 e O2 na seção 3 | Quatro estados (regra de paridade) / só preenchido e cliente sem veículo. Decidir antes da F50 |
| QA-11 | Média | Numeração de features divergente | Comparar o card (F47, F53, F54; API F48, F52) com o documento de produto (F50, F51; API F49) | Mesmo número / o retorno do cadastro está atribuído à "F50" |
| QA-12 | Média | Card desatualizado | Ler o critério 7 e o "Fora do escopo" do card | Permitir "Adicionar veículo" / card proíbe cadastrar veículo no fluxo |
| QA-04 | Baixa | Aviso cobre a parcela de Roberto Alves | Abrir O5, O7 ou R3 | Linha legível / coberta |
| QA-06 | Baixa, decisão do PO | "Cancelar" desativado durante o envio | Abrir O4 ou R2 | Critério 6 diz "qualquer passo" / não cancela |
| QA-07 | Baixa | Erro de salvar sempre culpa a internet | Abrir O6 ou R4 | Mensagem para 401 e 500 / não desenhada |
| QA-08 | Baixa | `276:4987` mantém a barra antiga | Abrir a captura de origem | Usar A1 como referência |
| QA-09 | Baixa | Commits em dois padrões e idiomas | `git log 8709a4f..HEAD` | Padrão da casa / tarefa 10 pede Conventional Commits |
| QA-13 | Baixa | "Adicionar veículo" sai do fluxo | No O2s, tocar no botão | Cadastro de Marcos Lima com volta à F46 / frame F26 `106:2334`, com "Teodoro Lemos", seção não aprovada |
| QA-14 | Baixa | Captura 02 mostra o O2s antigo | Abrir a captura 02 | 3 botões / 2 botões. Vale a captura 08 |
| QA-15 | Baixa | Foco visível só desenhado na tab bar | Procurar frame de foco de vaga ou botão | Foco definido / não há frame |

Fechados nesta rodada: QA-02 (anotações agora no repositório), QA-03 (teste da aprovação), QA-05 (destino de "Escolher outro cliente" registrado).

## Falta para a aprovação humana

1. Percorrer os 7 roteiros no Present (tarefa 7).
2. Conferir no Figma as anotações N1 a N3 e a área de 44 × 44 (tarefa 8).
3. Atualizar o card: critério 7 e "Fora do escopo" (QA-12); confirmar a feature do retorno (QA-11).
4. PO decidir: retorno ao salvar o veículo, "Escolher outro cliente" secundário, QA-06 e QA-10.
5. PO aprovar; criar a versão nomeada; registrar papel, data, frames e versão em `figma.md` e na seção 10 (tarefa 9).

## Fora da F46

`node --test "docs/**/*.test.mjs"` tem 2 falhas em outras features: conferência F27 x F40 e conferência da F42.

Na 1ª rodada, `verify` sem `clean` deu 2 falhas e 7 erros na API por migrations antigas em `target/`; `clean verify` passou (577 unitários, 868 de integração). Não reexecutado nesta rodada.

Dado pessoal: a F46 não tem código, log nem permissão para testar; os frames usam dados declarados fictícios.
