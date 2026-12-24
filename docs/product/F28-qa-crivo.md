# F28: QA do CRIVO

Data: 2026-12-24. Commit avaliado: 8a7df68. **Veredito: não apresentar para aprovação final.**

Bloqueio: não havia ferramenta do Figma nesta sessão. Nenhum frame foi aberto nem capturado. Os achados vêm dos documentos e do código.

## Achados

| Id | Severidade | Achado | Como reproduzir | Esperado | Obtido (evidência) |
|---|---|---|---|---|---|
| A1 | Alta | Protótipo desenhado sem a F39 aprovada (crit. 23) | Abrir o PRD da F39, seção 12 | Linha "Aprovado" antes do desenho | "Aprovação: não registrada" |
| A2 | Alta | Formulário da F29 não existe (crit. 16; US-25 do PRD da F28) | Ler as seções 0 e 4 do doc da F28 | Instância de mestre na seção da F29 | Mestre provisório `184:3835` na seção da F28 |
| M1 | Média | Criar OS sem formulário vazio, sem carregando e erro ao carregar cliente e veículo (crit. 2 e 8) | Ler a seção 5 do doc, grupo Criar | Quatro estados | N1 a N6 não os listam |
| M2 | Média | Sem tela de adicionar peça com quantidade (D3; `ux-ui-mapeamento.md`, seção 5) | Em D1, tocar "Adicionar peça" | Tela de adicionar peça | Só D9, de serviço; botão sem ligação (seção 7) |
| M3 | Média, a confirmar | Nenhum frame identificado para a transição a partir de ABERTA (crit. 4) | Em D4 (aberta), abrir a transição | Só EM_ANALISE e CANCELADA | O inventário não lista esse frame |
| M4 | Média | Filtro se perde depois de mudar status ou pagar (crit. 7) | O1, filtro "Em andamento", #0207, alterar status, voltar | Lista filtrada | O1 sem filtro (seção 7) |
| M5 | Média | Token `color/text/placeholderError` sem aprovação, usado em N2, P7, D12 e P13 e ausente do doc da F28 (crit. 22) | Ler em `figma.md` as pendências e o critério 15 da F27 | Pendência listada na F28 | Só consta no `figma.md` |
| B1 | Baixa | Sem frame de busca sem resultado (crit. 3) | Ler a seção 5, grupo Lista | Vazio de busca | Só o de filtro (O5) |
| B2 | Baixa | Sem frame de valor zero no pagamento (crit. 15) | Ler a seção 5, grupo Parcelas | Mensagem para zero | P13 descreve só valor vazio |

Fora da F28: `docs/design/f27-frames/conferencia-f40.test.mjs` falha com "já existe: ui/list-card".

## Como conferir por frame

Link de cada frame: `https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=<id com hífen>`, com os ids da seção 5 de `docs/design/F28-prototipo-os.md`. Exemplo, O1: <https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=172-2928>. Estado da conferência: **0 de 50 frames conferidos pelo CRIVO**.
