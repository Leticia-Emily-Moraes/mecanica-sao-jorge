# F29 · QA (CRIVO, rodada 2, 2026-12-24)

Veredito: **não aprovar**. F39 sem aprovação (FIN-08), modo Present não percorrido e defeitos abertos abaixo.

## Limite desta rodada

A sessão não tinha ferramenta do Figma. A conferência visual usou as 11 capturas exportadas pelo ESQUADRO (`f29-capturas/`), não os nós do arquivo. Não verificado: Present, reações, anotações no Figma, selo da F28, teclado, leitor de tela e aparelho.

Contratos lidos: F07a (`ParcelaController`, `ParcelaService`, `ParcelaListResponse`) e F22 (ADR-064, ADR-065, seção do contrato em `arquitetura-backend.md`, `PagamentoRegistroAceiteIT`, desabilitado e não executado), na branch `feat/f22-f07b-registro-de-pagamento-com-forma-de`. F23, F31 e F32 não têm especificação no repositório.

## Achados abertos

| ID | Severidade | Achado | Como reproduzir | Esperado | Obtido (evidência) |
|---|---|---|---|---|---|
| F29-01 | Bloqueante | F39 sem aprovação | Abrir `docs/product/F39-redesenho-wireframes-navegacao-figma.md` | Aprovação registrada | Pendente |
| F29-13 | Alta | Lista e detalhe mostram descrição de lançamento automático que nenhum contrato fornece | Ler `financeiro` na V2 e o ADR-064, regra 4 | Coluna e quem a grava definidos | Não há `financeiro.descricao`; a F22 não grava descrição e a deixa para a F32 |
| F29-12 | Média | Texto com sinal não sai da regra da seção 10 | `Intl.NumberFormat('pt-BR', …, signDisplay: 'always').format(-86.9)` | `− R$ 86,90`, como em FL1 | `-R$ 86,90` (hífen, sem espaço), Node; Hermes não testado |
| F29-15 | Média | Envio sem desenho para 422 `PARCELA_QUITADA` e 404 | Outra pessoa quita a parcela com FR1 aberto e a primeira envia | Mensagem própria e volta à lista | Só há FR4, com "Tentar novamente", que repetiria o erro |
| F29-16 | Média | Anel de foco da barra inferior recortado | Ampliar as abas de `06-foco-parcelas.png` | Contorno visível em volta da aba (FIN-05) | Só barras verticais; topo e base não aparecem |
| F29-17 | Média | Detalhe sem forma de pagamento | Comparar FD1 com o ADR-064, regra 4 | Campo, ou decisão registrada de omitir | O ADR diz que a F23 lê a forma pelo `pagamento_id`; FD1 não a mostra |
| F29-14 | Baixa | Valores de origem sem chave | Seção 11; FD1 e FD2 | Chave para "Pagamento da OS" e "Manual" | Só há "Origem: …", usada na lista |
| F29-18 | Baixa | Mesmo lançamento com duas descrições | FL1, item da OS #0212, depois FD1 | Mesmo texto | "Pagamento da OS #0212" e "Pagamento da parcela 1 de 3 da OS #0212" |
| F29-19 | Baixa | "Cancelar" desabilitado com dois estilos | Comparar FR6 e FM4 | Um estilo de desabilitado | Texto `#1E3A3F` (9,06:1, parece ativo) e `#6E6A66` (4,01:1), medidos no PNG |
| F29-20 | Baixa | Seções 10 e 17 omitem que o contrato aceita `data` | `POST /api/v1/parcelas/{id}/pagamentos` na F22 | Texto dizer que é opcional e não futura | "Pagamento não tem campo de data" |

## Achados da rodada 1

| ID | Situação |
|---|---|
| F29-02 | "Todas" removido; "Pagas" bate com `status=PAGO` no código. Falta o dono da F07a |
| F29-03 | Anéis presentes nas capturas; resta o F29-16 |
| F29-04 | Corrigido segundo o autor; não verificado |
| F29-05, 06, 09, 11 | Resolvidos (especificação e capturas) |
| F29-07, 08 | Registrados como fora do escopo; falta decisão da pessoa |
| F29-10 | Não verificado; as capturas da F28 não foram regeradas |

## Testes

Sem código de app na F29: não há unitário, integração nem ponta a ponta. Os testes leem documentos, migrations e a assinatura dos PNGs, não o Figma. Os defeitos F29-12 a F29-15 estão como `todo` em `f29-crivo.test.mjs`.

## Dados pessoais

Capturas com nomes fictícios, sem CPF, telefone ou e-mail. O log da listagem da F07a leva só ids (lido, não executado). Retenção em aberto (D3).
