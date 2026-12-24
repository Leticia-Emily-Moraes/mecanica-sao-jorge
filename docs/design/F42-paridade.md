# F42 — Lista e criação de OS: paridade com a F28

## Release

**A F42 não vai a release sozinha.** O cartão da lista não tem toque porque o
detalhe da OS não existe: ela só é liberada junto com a feature de detalhe.
Sem feature flag. Registrar esta frase na PR.

## Base de design

- Protótipo: [F28-prototipo-os.md](F28-prototipo-os.md), no Figma
  <https://www.figma.com/design/FPdB8RymAnN81pbKfizdzE?node-id=170-2912>.
- O documento da F28 ainda diz "AGUARDANDO APROVAÇÃO. Não aprovado". A
  implementação partiu da afirmação do comandante de que a F28 foi aprovada;
  falta atualizar o registro na F28.

## Como as capturas foram feitas

- Simulador iPhone 17, iOS 26.5, Expo Go. **Android não verificado.**
- API do `origin/main` (tem o `POST /ordens-servico`) com MySQL descartável e
  dados fictícios.
- Carregando, erro e vazio forçados por um proxy local; login por uma rota
  temporária, apagada e nunca commitada.
- Sem automação de toque: formulário preenchido, seletores abertos e erros de
  campo **não foram capturados** (estão cobertos por teste de componente).
- VoiceOver **não testado**.

## Quadro × app

| Estado | F28 | App |
|---|---|---|
| Lista preenchida | ![](f28-capturas/O1-lista.png) | ![](F42-capturas/cheia.png) |
| Lista vazia | ![](f28-capturas/O2-lista-vazia.png) | ![](F42-capturas/vazio.png) |
| Lista carregando | ![](f28-capturas/O3-lista-carregando.png) | ![](F42-capturas/carregando.png) |
| Lista com erro | ![](f28-capturas/O4-lista-erro.png) | ![](F42-capturas/erro.png) |
| Nova OS (F28 preenchida, app vazio) | ![](f28-capturas/N1-nova-os.png) | ![](F42-capturas/nova.png) |
| Nova OS carregando | ![](f28-capturas/N8-criar-carregando-dados.png) | ![](F42-capturas/nova-carregando.png) |
| Nova OS com erro | ![](f28-capturas/N9-criar-erro-dados.png) | ![](F42-capturas/nova-erro.png) |
| Sucesso | ![](f28-capturas/N5-criar-sucesso.png) | ![](F42-capturas/sucesso.png) |

## Divergências

| Onde | Divergência | Motivo |
|---|---|---|
| Sucesso | Aviso na lista, não a tela N5 | O critério 8 pede voltar à lista com confirmação |
| Nova OS carregando | Indicador central, sem esqueleto | `StateView` da F40 |
| Carregando | Indicador nativo do iOS | `StateView` da F40 |
| Erro | Ação no rodapé; ícone de nuvem, não de Wi-Fi | `StateView` da F40 |
| Cartão | Raio 12 e respiro 14, não 8 e 13 | Reuso do `ListCard` |
| Nova OS | Caixa de informação cinza, sem borda escura | Componente existente |
| Nova OS | Descrição em campo de várias linhas, mais alto | `TextField` multilinha |
| Chips | Recuo lateral de ~4 pt | Espaço do anel de foco |
| Aviso de sucesso | Encostado no cabeçalho | `InlineNotice` existente, sem margem |
| Seletores | Folha em tela cheia | A F28 não desenha o seletor aberto |

## Outras diferenças do cartão da feature

- Commits em português no imperativo, não Conventional Commits (regra da casa).
- O número da OS tem quatro dígitos aqui (`#0046`); o histórico do veículo
  (F35) mostra sem zeros à esquerda.
- Sem uso offline nem gravação local de OS ou cliente (fora do escopo).

## Dado pessoal (LGPD)

Nome do cliente, placa e modelo, vindos da API, só em memória. Base legal:
execução de contrato (art. 7º, V). O app não define retenção porque não
armazena; a retenção é a do servidor, registrada em
[../security/lgpd-registro-dados-pessoais.md](../security/lgpd-registro-dados-pessoais.md).
