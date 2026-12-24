---
status: proposto
date: 2026-12-23
decision-makers: [CARTOGRAFO (Arquiteto), pessoa dona do produto (aceite)]
consulted: [VIGIA (auditoria F45, achados VG-01 a VG-04)]
informed: [REGENTE, ESPRESSO, CRIVO, ANCORA, PERGAMINHO, PRUMO, ORLA]
---

# Recusar no `JwtDecoder`, com 401, token de usuário inativo ou inexistente

Histórico de status:

* 2026-12-23: proposto (F06a, etapa do CARTOGRAFO), branch `feat/f06-f06a-os-listar-com-filtro-por-status-e-b`. O aceite formal é da pessoa dona do produto.

Vínculos: F06a (critério 10, US-OS-LST-10, achado A1), parte "usuário inativo" do card F-API-9 do [catálogo de correções da F45](../../product/F45-catalogo-de-cards-de-correcao.md), achados VG-01 e VG-03 da [auditoria da VIGIA](../../security/F45-vigia-auditoria-lgpd-jwt.md). Complementa o [ADR-004](ADR-004-autenticacao-stateless-via-jwt-hs256.md): o token continua HS256, sem sessão nem refresh; muda só a afirmação de que a revogação ocorre apenas por expiração ou troca de segredo. Aplica o ADR-011 (formato do erro) e o ADR-046 (500 em até 5 s com o banco fora).

## Escopo

Pertence à F06a porque a revisão humana de 24/11 (23:21) pediu, no critério 10, rejeitar no `JwtDecoder` o token de usuário com `ativo=0`, com teste de regressão na lista. O usuário inexistente (VG-03) cai na mesma consulta, sem código a mais.

Fica fora, porque não foi pedido na F06a:

* conferir o emissor (`iss`, VG-02): continua no card F-API-9, que já previa a divisão em "usuário inativo" primeiro e "emissor" depois;
* tolerância de 60 s no vencimento (VG-04): continua no card F-API-3.

O efeito alcança toda rota protegida, não só a lista. É consequência do ponto escolhido: restringir a uma rota custaria código e deixaria as outras abertas.

## Contexto e problema

`AuthService.login` confere `usuarios.ativo`, mas o `JwtDecoder` confere só assinatura e validade. A VIGIA provou por HTTP em 2026-11-25 que o token emitido antes de `ativo = 0` continua recebendo 200, por até 7 dias (VG-01), assim como token com `sub` inexistente (VG-03). O caso `ativo = 0` foi repetido em 2026-12-23 em `GET /api/v1/ordens-servico`, com o `api.jar` da `main`: 200. Na lista de OS isso expõe nome, placa e valor de todas as ordens a quem já foi desligado. Onde e como recusar esse token?

## Fatores de decisão

* F1: depois de `ativo = 0`, a requisição seguinte com o token antigo recebe 401 em toda rota protegida, presente ou futura, sem código por controller.
* F2: no máximo 1 comando SQL a mais por requisição autenticada, por chave primária, sem carregar `senha_hash`.
* F3: falha de banco durante a conferência nunca vira 200 nem 401. O 401 faria o app apagar o token e voltar ao login (`apps/mobile/src/services/http-client.ts`, `SessaoExpiradaError`).
* F4: nenhuma tabela, dependência ou infraestrutura nova.

## Opções consideradas

* A: validador `OAuth2TokenValidator<Jwt>` no `JwtDecoder`, com consulta a `usuarios` por requisição.
* B: `HandlerInterceptor` do Spring MVC, depois da autenticação.
* C: reduzir a expiração do token, sem consulta.
* D: lista de tokens revogados em tabela.
* E: manter como está e trocar o `JWT_SECRET` a cada desligamento.

## Resultado da decisão

Opção escolhida: **A**, porque é a única que recusa o token antes de qualquer rota (F1), com uma consulta por chave primária (F2) e sem estrutura nova (F4). É também o ponto pedido pela revisão humana.

Regras:

1. **Usuário ativo.** `security.UsuarioAtivoValidator` lê o `sub`. Se for nulo, não numérico, inexistente ou de usuário com `ativo = 0`, o token é inválido. A consulta é `UsuarioRepository.existsByIdAndAtivoTrue(Long id)`, que não materializa a entidade.
2. **Ordem.** A validação padrão do Spring Security (`JwtValidators.createDefault()`) continua e roda primeiro; o banco só é consultado se ela passar. O `DelegatingOAuth2TokenValidator` executa todos os validadores sem parar no primeiro erro, então a regra 1 precisa ficar atrás de uma condição explícita. Definir só o validador novo no decoder apagaria a conferência de validade.
3. **Resposta.** O mesmo 401 de sempre (`NAO_AUTENTICADO`, "Nao autenticado"), pelo `RestAuthenticationEntryPoint`, sem dizer se o usuário está inativo ou não existe. Token e `sub` recusado não vão para log.
4. **Banco fora.** 500 `ERRO_INTERNO` no formato do ADR-011, em até 5 s. A exceção nasce dentro do filtro de segurança, onde o `GlobalExceptionHandler` não alcança. Um filtro pequeno, antes do `BearerTokenAuthenticationFilter`, captura `DataAccessException` e `TransactionException` e as entrega ao bean `handlerExceptionResolver`. Faz parte da correção: sem ela, a regra 1 criaria uma falha nova (F3).

Sem cache: um cache de N segundos devolveria a janela que esta decisão fecha.

### Fluxo

```mermaid
sequenceDiagram
    autonumber
    actor A as App
    participant F as Filtro de bearer token
    participant D as JwtDecoder
    participant V as UsuarioAtivoValidator
    participant DB as MySQL (usuarios)
    participant C as Controller
    A->>F: requisição + token
    F->>D: decode
    D->>D: assinatura HS256 e validade
    alt alguma falhou
        D-->>A: 401, sem tocar o banco
    else passaram
        D->>V: validate (sub)
        V->>DB: existe id com ativo = 1?
        alt inativo ou inexistente
            V-->>A: 401 com o mesmo corpo
        else banco fora
            DB-->>A: 500 ERRO_INTERNO
        else ativo
            V-->>C: segue a requisição
        end
    end
```

### Ameaças (STRIDE)

| Ameaça | Cenário | Controle | Risco residual |
|---|---|---|---|
| S | Pessoa desligada usa o token que ficou no aparelho | Regra 1 | Token roubado de usuário **ativo** vale até expirar ou até alguém desativar o usuário |
| S | Token de outro ambiente com o mesmo segredo | Nenhum aqui | Aceito se o `sub` existir e estiver ativo neste ambiente (VG-02). Fecha no card F-API-9; até lá, o segredo tem de ser único por ambiente (ADR-009) |
| T | `sub` forjado | Assinatura conferida antes do validador; consulta parametrizada | Só com o segredo vazado |
| I | Resposta revela se o usuário existe | Mesmo corpo de 401 em todos os casos | Diferença de tempo só é visível para quem tem token assinado |
| D | Uma consulta a mais por requisição | Chave primária; assinatura inválida não chega ao banco | A API autenticada passa a depender do banco em toda rota, o que já acontecia na prática |
| E | Mudança de `perfil` não reflete no token | Nenhum: não há permissão por perfil hoje | Tratar quando a autorização por perfil entrar |

### Dado pessoal

Nenhuma coleta nova. Lê `usuarios.id` e `usuarios.ativo`, com a finalidade de controle de acesso já registrada em `docs/security/lgpd-registro-dados-pessoais.md`. Atende o art. 46 da LGPD (medida de segurança contra acesso não autorizado). Nada é gravado, logo não há prazo de retenção novo.

### Consequências

* Bom, porque desligar alguém passa a ser um `UPDATE` em `usuarios.ativo`, sem derrubar a sessão dos demais.
* Bom, porque a conferência do `sub` deixa de depender de cada service; hoje só o `MovimentacaoEstoqueService` a faz.
* Ruim, porque toda requisição autenticada ganha uma ida ao banco. O custo em ms não foi medido.
* Ruim, porque os testes `@WebMvcTest` que importam `JwtConfig` passam a precisar de um `UsuarioRepository` simulado, e os testes que enviam token assinado e esperam 200 passam a precisar desse usuário no banco.
* Neutro, porque reativar o usuário revalida um token antigo ainda não expirado.
* Neutro, porque não existe tela nem endpoint para desativar usuário: hoje é SQL manual.

### Confirmação

Testes do ESPRESSO, contra MySQL real e com token emitido pelo login real, nunca com o `jwt()` simulado, que pula o decoder:

| Caso em `GET /api/v1/ordens-servico` | Esperado |
|---|---|
| Login, 200, `ativo = 0`, mesmo token | 401, corpo sem `itens`, nome ou placa |
| Mesmo token depois de `ativo = 1` | 200 |
| `sub` inexistente, `sub` não numérico, sem `sub` | 401 com o mesmo corpo |
| Vencido há mais de 60 s, com usuário ativo | 401 (a validação padrão não se perdeu) |
| Banco fora (`TcpProxy`, como em `ServicoFalhaBancoIT`), token válido | 500 no formato do ADR-011, em menos de 5 s |

O primeiro caso deve ser visto falhando (200) antes da correção. Em revisão de PR: nenhuma classe além de `JwtConfig` constrói `JwtDecoder` em `src/main`.

## Prós e contras das opções

### A: validador no `JwtDecoder` (escolhida)

* Bom, porque vale para qualquer rota protegida.
* Bom, porque usa o ponto de extensão do Spring Security, sem filtro de autenticação próprio.
* Ruim, porque o erro de banco sai do alcance do handler global e pede a regra 4.
* Custo: 2 classes pequenas, 1 método de repositório, a montagem no `JwtConfig` e o ajuste dos testes que emitem token.

### B: `HandlerInterceptor`

* Bom, porque o erro de banco cai no `GlobalExceptionHandler` sem código extra.
* Ruim, porque só cobre o que passa pelo Spring MVC, e a requisição já está autenticada quando ele roda (F1 depende do registro certo dos caminhos).
* Custo: 1 classe e o registro de caminhos, a manter igual ao `PUBLIC_PATHS`.

### C: reduzir a expiração

* Bom, porque não consulta o banco.
* Ruim, porque só encurta a janela (F1 não atendido) e, sem refresh token, obriga novo login várias vezes ao dia.
* Custo: uma variável de ambiente, mais o atrito diário na oficina.

### D: lista de revogados

* Bom, porque revoga um aparelho sem desativar a pessoa.
* Ruim, porque também consulta o banco por requisição e exige tabela, `jti`, limpeza e tela (F4).
* Custo: 1 migration, 1 rotina de expurgo e 1 endpoint. Revisitar se surgir "sair de todos os aparelhos".

### E: manter como está

* Bom, porque não muda código.
* Ruim, porque F1 depende de alguém lembrar de trocar o segredo, e a troca desconecta todo mundo.
* Custo: reinício da API e novo login geral a cada desligamento.

## Mais informações

* Até o merge, vale o procedimento provisório: trocar o `JWT_SECRET` ao desligar alguém.
* Os testes existentes que esperam 401 por token vencido precisam de usuário ativo no banco; sem isso podem passar pelo motivo errado.
* O card F-API-9 deve passar a cobrir só o emissor quando esta correção entrar (BUSSOLA e PRUMO atualizam o catálogo).
* Revisitar quando entrar permissão por perfil, refresh token ou multi-tenant.
