"""Roteiro caixa-preta dos cenarios US-FIN-LAN (F32) contra a API e um MySQL DESCARTAVEL.

O roteiro cria um usuario no banco e, no fim, derruba o conteiner do MySQL (US-FIN-LAN-11).
Nunca aponte para um banco com dado real. Preparo e execucao: ver docs/qa/F32-qa.md.
"""

import argparse
import base64
import datetime
import hashlib
import hmac
import json
import subprocess
import time
import urllib.error
import urllib.request

ROTA = "/api/v1/financeiro"
EMAIL = "crivo@example.com"
SENHA = "senha-crivo-123"

parser = argparse.ArgumentParser()
parser.add_argument("--base", required=True)
parser.add_argument("--jwt-secret", required=True)
parser.add_argument("--conteiner", required=True)
parser.add_argument("--senha-bcrypt", required=True, help="hash bcrypt da senha de teste")
args = parser.parse_args()

resultados = []


def mysql(sql):
    comando = ["docker", "exec", args.conteiner, "mysql", "-uroot", "-pcrivo-root",
               "--default-character-set=utf8mb4", "-N", "-B", "mecanica_sao_jorge", "-e", sql]
    return subprocess.run(comando, check=True, capture_output=True, text=True).stdout.strip()


def chamar(metodo, caminho, corpo=None, token=None):
    requisicao = urllib.request.Request(args.base + caminho, method=metodo)
    if corpo is not None:
        requisicao.data = corpo.encode()
        requisicao.add_header("Content-Type", "application/json")
    if token:
        requisicao.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(requisicao, timeout=30) as resposta:
            return resposta.status, dict(resposta.headers), resposta.read().decode()
    except urllib.error.HTTPError as erro:
        return erro.code, dict(erro.headers), erro.read().decode()


def assinar(sub, validade_segundos):
    def b64(dados):
        return base64.urlsafe_b64encode(dados).rstrip(b"=").decode()

    agora = int(time.time())
    cabecalho = b64(json.dumps({"alg": "HS256"}).encode())
    claims = {"sub": sub, "iat": agora - 7200, "exp": agora + validade_segundos}
    conteudo = cabecalho + "." + b64(json.dumps(claims).encode())
    assinatura = hmac.new(args.jwt_secret.encode(), conteudo.encode(), hashlib.sha256).digest()
    return conteudo + "." + b64(assinatura)


def total():
    return int(mysql("SELECT COUNT(*) FROM financeiro"))


def corpo(**troca):
    campos = {"tipo": '"SAIDA"', "valor": "1500.00",
              "descricao": '"Aluguel de novembro"', "data": '"2026-11-05"'}
    campos.update(troca)
    return "{" + ",".join(f'"{k}":{v}' for k, v in campos.items() if v is not None) + "}"


def caso(criterio, nome, payload, status_esperado, token, campo=None, grava=0):
    antes = total()
    status, _, texto = chamar("POST", ROTA, payload, token)
    gravadas = total() - antes
    ok = status == status_esperado and gravadas == grava
    if campo:
        erros = json.loads(texto).get("erros", []) if texto else []
        ok = ok and campo in [e.get("campo") for e in erros]
    resultados.append((criterio, ok))
    print(f"[{'PASSOU' if ok else 'FALHOU'}] {criterio} {nome}: esperado {status_esperado}"
          f"{' campo ' + campo if campo else ''}, linhas +{grava}; obtido {status}, linhas +{gravadas}")
    return status, texto


mysql("INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES "
      f"('CRIVO', '{EMAIL}', '{args.senha_bcrypt}', 'FUNCIONARIO')")
status, _, texto = chamar("POST", "/api/v1/auth/login",
                          json.dumps({"email": EMAIL, "senha": SENHA}))
print("login:", status)
token = json.loads(texto)["token"]
usuario = mysql(f"SELECT id FROM usuarios WHERE email = '{EMAIL}'")
hoje = datetime.date.today()

status, texto = caso("01", "saida valida", corpo(), 201, token, grava=1)
print("     corpo:", texto[:300])
caso("02", "entrada valida hoje",
     corpo(tipo='"ENTRADA"', valor="80.50", descricao='"Venda de sucata"', data=f'"{hoje}"'),
     201, token, grava=1)
caso("03", "vinculos no corpo", corpo(os_id="7", pagamento_id="9", ordemServicoId="7",
                                      pagamentoId="9"), 201, token, grava=1)
for nome in ["tipo", "valor", "descricao", "data"]:
    caso("04", f"sem {nome}", corpo(**{nome: None}), 400, token, nome)
for valor in ['"TRANSFERENCIA"', '"entrada"']:
    caso("05", f"tipo {valor}", corpo(tipo=valor), 400, token, "tipo")
for valor in ["0", "-1", "10.005", '"abc"']:
    caso("06", f"valor {valor}", corpo(valor=valor), 400, token, "valor")
amanha = hoje + datetime.timedelta(days=1)
for valor in ['"05/11/2026"', '"2026-02-30"', f'"{amanha}"']:
    caso("07", f"data {valor}", corpo(data=valor), 400, token, "data")
for nome, valor in [("vazia", '""'), ("so espacos", '"   "'), ("256", '"' + "a" * 256 + '"')]:
    caso("08", f"descricao {nome}", corpo(descricao=valor), 400, token, "descricao")
for hostil in ["<script>alert(1)</script>", "'; DROP TABLE financeiro;--"]:
    caso("09", f"descricao hostil {hostil}", corpo(descricao=json.dumps(hostil)), 201, token,
         grava=1)

caso("10", "sem token", corpo(), 401, None)
caso("10", "token expirado", corpo(), 401, assinar(usuario, -3600))
caso("10", "token com assinatura alterada", corpo(), 401, token[:-4] + "AAAA")
status, _, _ = chamar("GET", "/api/v1/parcelas", token=assinar(usuario, 3600))
print("controle: token forjado valido em GET /api/v1/parcelas:", status,
      "(prova que o 401 do expirado vem da validade)")

status, cabecalhos, texto = chamar("POST", ROTA, corpo(), token)
print("resposta bruta do POST valido:", status, "Location:", cabecalhos.get("Location"))
print("    ", texto[:300])

status, _, texto = chamar("GET", "/v3/api-docs")
caminhos = json.loads(texto)["paths"]
documentado = caminhos.get(ROTA, {}).get("post", {}).get("responses", {})
ok = {"201", "400", "401", "500"} <= set(documentado)
resultados.append(("13", ok))
print(f"[{'PASSOU' if ok else 'FALHOU'}] 13 OpenAPI: {ROTA} presente={ROTA in caminhos},"
      f" respostas={sorted(documentado)}")

colunas = mysql("SELECT CONCAT(column_name, ':', column_type, ':', is_nullable) "
                "FROM information_schema.columns WHERE table_schema = 'mecanica_sao_jorge' "
                "AND table_name = 'financeiro' ORDER BY ordinal_position").split("\n")
nomes = [c.split(":")[0] for c in colunas]
ok = {"valor", "descricao", "data_movimento"} <= set(nomes)
resultados.append(("12", ok))
print(f"[{'PASSOU' if ok else 'FALHOU'}] 12 colunas de financeiro: {colunas}")

subprocess.run(["docker", "stop", args.conteiner], check=True, capture_output=True)
status, _, texto = chamar("POST", ROTA, corpo(descricao='"SEGREDO-CRIVO"', valor="4321.99"), token)
ok = status == 500 and "SEGREDO-CRIVO" not in texto and "Exception" not in texto
resultados.append(("11", ok))
print(f"[{'PASSOU' if ok else 'FALHOU'}] 11 banco indisponivel: esperado 500; obtido {status}")
print("     corpo:", texto[:300])

criterios = sorted({c for c, _ in resultados})
for criterio in criterios:
    do_criterio = [ok for c, ok in resultados if c == criterio]
    print(f"criterio {criterio}: {sum(do_criterio)}/{len(do_criterio)} casos passaram")
