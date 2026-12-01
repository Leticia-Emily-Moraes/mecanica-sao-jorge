"""F45, VIGIA: sondagem de JWT e de dado pessoal em resposta e log, contra o api.jar real.

Uso: python3 -I docs/security/f45_vigia_sondagem_jwt_lgpd.py <dir-de-trabalho> [<caminho-do-api.jar>]

Sobe um MySQL 8.4 descartavel no Docker e o apps/api/target/api.jar, faz login real e exercita
as rotas de Clientes e Veiculos. Senha do banco, JWT_SECRET e senha do usuario sao gerados na
execucao e nunca impressos. Todo dado de cliente e ficticio: CPF com digito verificador invalido,
telefone com DDD 20 (inexistente) e email em example.com (politica de dados do cliente, secao 7).
Ao final remove o conteiner e encerra a API.
"""

import base64
import hashlib
import hmac
import json
import os
import secrets
import subprocess
import sys
import time
import urllib.error
import urllib.request

WORK = sys.argv[1]
os.makedirs(WORK, exist_ok=True)
JAR = sys.argv[2] if len(sys.argv) > 2 else os.environ.get("JAR", "apps/api/target/api.jar")
DBPORT, APIPORT, CONT = 13399, 18099, "f45-vigia-mysql"
BASE = "http://localhost:%d/api/v1" % APIPORT
ISS = "mecanica-sao-jorge-api"
DBPASS = secrets.token_urlsafe(18)
JWT_SECRET = secrets.token_urlsafe(48)
SENHA = secrets.token_urlsafe(12)
CORPOS = []


def sh(*args, **kw):
    return subprocess.run(list(args), capture_output=True, text=True, **kw)


def sql(comando):
    r = sh("docker", "exec", "-i", CONT, "mysql", "-uroot", "-p" + DBPASS, "-N", "oficina", "-e", comando)
    return r.stdout.strip()


def http(metodo, rota, token=None, corpo=None, cru=None):
    if cru is not None:
        dados = cru.encode()
    elif corpo is not None:
        dados = json.dumps(corpo).encode()
    else:
        dados = None
    req = urllib.request.Request(BASE + rota, data=dados, method=metodo)
    if token:
        req.add_header("Authorization", "Bearer " + token)
    if dados is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req) as r:
            return r.status, dict(r.headers), r.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode()


def caso(titulo, metodo, rota, token=None, corpo=None, cru=None):
    status, cab, texto = http(metodo, rota, token, corpo, cru)
    CORPOS.append(texto)
    print("### %-52s -> %s | %s" % (titulo, status, texto[:230]))
    return status, cab, texto


def b64(dado):
    return base64.urlsafe_b64encode(dado).rstrip(b"=").decode()


def jwt(sub, iss, exp_em_s, alg="HS256", chave=None):
    """Token forjado com o segredo do ambiente, so para provar o que o decoder aceita."""
    agora = int(time.time())
    claims = dict(sub=str(sub), perfil="FUNCIONARIO", iat=agora - 7200, exp=agora + exp_em_s)
    if iss:
        claims["iss"] = iss
    cab = b64(json.dumps(dict(alg=alg, typ="JWT")).encode())
    carga = b64(json.dumps(claims).encode())
    if alg == "none":
        return cab + "." + carga + "."
    k = (chave or JWT_SECRET).encode()
    assinatura = hmac.new(k, (cab + "." + carga).encode(), hashlib.sha256).digest()
    return cab + "." + carga + "." + b64(assinatura)


def subir():
    sh("docker", "rm", "-f", CONT)
    r = sh("docker", "run", "-d", "--name", CONT, "-e", "MYSQL_ROOT_PASSWORD=" + DBPASS,
           "-e", "MYSQL_DATABASE=oficina", "-p", "127.0.0.1:%d:3306" % DBPORT, "mysql:8.4")
    if r.returncode != 0:
        sys.exit("docker run falhou: " + r.stderr[-300:])
    for _ in range(90):
        if sql("SELECT 1") == "1":
            break
        time.sleep(2)
    env = dict(os.environ)
    env.update(DB_URL="jdbc:mysql://127.0.0.1:%d/oficina" % DBPORT, DB_USERNAME="root",
               DB_PASSWORD=DBPASS, SERVER_PORT=str(APIPORT), JWT_SECRET=JWT_SECRET)
    log = open(os.path.join(WORK, "api.log"), "w")
    api = subprocess.Popen(["java", "-jar", JAR], env=env, stdout=log, stderr=subprocess.STDOUT)
    for _ in range(90):
        try:
            with urllib.request.urlopen("http://localhost:%d/actuator/health" % APIPORT) as r:
                if b"UP" in r.read():
                    print("api up")
                    return api
        except Exception:
            time.sleep(2)
    api.kill()
    sys.exit("api nao subiu")


def main():
    api = subir()
    try:
        sondar()
    finally:
        api.terminate()
        api.wait(timeout=30)
        sh("docker", "rm", "-f", CONT)
        print("limpeza: api encerrada, conteiner removido")


def preparar():
    hash_ = sh("htpasswd", "-bnBC", "10", "", SENHA).stdout.strip().lstrip(":")
    sql("INSERT INTO usuarios (nome,email,senha_hash,perfil) VALUES "
        "('Usuario Vigia','vigia@oficina.test','%s','FUNCIONARIO')" % hash_)
    uid = sql("SELECT id FROM usuarios WHERE email='vigia@oficina.test'")
    st, _, txt = http("POST", "/auth/login", corpo=dict(email="vigia@oficina.test", senha=SENHA))
    token = json.loads(txt)["token"]
    print("login real: %s, token com %d caracteres" % (st, len(token)))
    print("=== 1. cliente e veiculo ficticios ===")
    _, cab, txt = caso("POST cliente (CPF DV invalido, DDD 20)", "POST", "/clientes", token,
                       dict(nome="Cliente Ficticio Vigia", telefone="(20) 91234-5678",
                            cpf="123.456.789-00", email="vigia.f45@example.com",
                            endereco="Rua Ficticia, 0"))
    cid = json.loads(txt)["id"]
    print("Cache-Control do 201: %s" % cab.get("Cache-Control"))
    _, _, txt = caso("POST veiculo", "POST", "/clientes/%s/veiculos" % cid, token,
                     dict(placa="ZZZ9Z99", marca="Marca", modelo="Modelo", ano=2015))
    return uid, token, cid, json.loads(txt)["id"]


def sondar_jwt(uid, token, cid, vid):
    print("=== 2. JWT pelo lado de quem nao deveria entrar ===")
    outra = "outra-chave-ficticia-com-mais-de-32-bytes-000"
    for rota in ("/clientes", "/clientes/%s" % cid, "/veiculos/%s" % vid, "/clientes/%s/veiculos" % cid):
        caso("GET %s sem token" % rota, "GET", rota)
        caso("GET %s expirado, assinatura valida" % rota, "GET", rota, jwt(uid, ISS, -600))
        caso("GET %s outra chave" % rota, "GET", rota, jwt(uid, ISS, 600, chave=outra))
        caso("GET %s alg none" % rota, "GET", rota, jwt(uid, ISS, 600, alg="none"))
    caso("PUT cliente com token expirado", "PUT", "/clientes/%s" % cid, jwt(uid, ISS, -600),
         dict(nome="Invasor", telefone="20900000000"))
    caso("POST veiculo com token expirado", "POST", "/clientes/%s/veiculos" % cid, jwt(uid, ISS, -600),
         dict(placa="YYY9Y99", marca="M", modelo="M", ano=2015))
    print("nome no banco depois do PUT expirado: %s" % sql("SELECT nome FROM clientes WHERE id=%s" % cid))
    print("veiculos no banco: %s" % sql("SELECT COUNT(*) FROM veiculos"))
    print("--- o que o decoder aceita alem do token do login ---")
    det = "/clientes/%s" % cid
    caso("GET detalhe, iss de outro ambiente", "GET", det, jwt(uid, "outro-ambiente", 600))
    caso("GET detalhe, sem iss", "GET", det, jwt(uid, None, 600))
    caso("GET detalhe, sub de usuario inexistente", "GET", det, jwt(999999, ISS, 600))
    caso("GET detalhe, expirado ha 30 s", "GET", det, jwt(uid, ISS, -30))
    caso("GET detalhe, expirado ha 90 s", "GET", det, jwt(uid, ISS, -90))
    sql("UPDATE usuarios SET ativo=FALSE WHERE id=%s" % uid)
    caso("GET detalhe, token do login, usuario desativado", "GET", det, token)
    caso("login do usuario desativado", "POST", "/auth/login", None,
         dict(email="vigia@oficina.test", senha=SENHA))
    sql("UPDATE usuarios SET ativo=TRUE WHERE id=%s" % uid)


def sondar_erros(token, cid):
    # A API exige CPF (ARQ-19). Todos os CPFs abaixo tem digito verificador invalido: na serie
    # 123456789xx so o final 09 e valido.
    print("=== 3. dado pessoal em resposta de erro ===")
    caso("POST CPF repetido, outra pontuacao", "POST", "/clientes", token,
         dict(nome="Outro Ficticio", telefone="20900000001", cpf="12345678900"))
    caso("POST email repetido, outra caixa", "POST", "/clientes", token,
         dict(nome="Outro Ficticio", telefone="20900000002", cpf="12345678902",
              email="VIGIA.F45@example.com"))
    _, _, txt = http("POST", "/clientes", token,
                     dict(nome="Segundo Ficticio", telefone="20900000005", cpf="12345678905"))
    outro = json.loads(txt)["id"]
    caso("PUT de outro cliente com o CPF do primeiro", "PUT", "/clientes/%s" % outro, token,
         dict(nome="Segundo Ficticio", telefone="20900000005", cpf="123.456.789-00"))
    caso("PUT de outro cliente com o email do primeiro", "PUT", "/clientes/%s" % outro, token,
         dict(nome="Segundo Ficticio", telefone="20900000005", cpf="12345678905",
              email=" Vigia.F45@example.com "))
    caso("POST CPF com letra", "POST", "/clientes", token,
         dict(nome="Outro Ficticio", telefone="20900000003", cpf="98765abc432"))
    caso("POST telefone com 9 digitos", "POST", "/clientes", token,
         dict(nome="Outro Ficticio", telefone="209123456", cpf="12345678906"))
    caso("POST email invalido", "POST", "/clientes", token,
         dict(nome="Outro Ficticio", telefone="20900000004", cpf="12345678904",
              email="sem-arroba.example.com"))
    caso("POST JSON malformado com CPF", "POST", "/clientes", token, cru='{"cpf":"55566677788",')
    caso("POST veiculo com placa de outro", "POST", "/clientes/%s/veiculos" % cid, token,
         dict(placa="zzz-9z99", marca="M", modelo="M", ano=2015))
    caso("GET id com 11 digitos no caminho", "GET", "/clientes/12345678900", token)
    print("=== 4. busca pelo parametro real q ===")
    for q in ("%25", "_", "%5C", "%27%20OR%201%3D1%20--%20", "%22%20OR%20%221%22%3D%221",
              "vigia.f45", "91234-5678", "12345678900"):
        caso("GET ?q=" + q, "GET", "/clientes?q=" + q, token)


def conferir_log(token):
    time.sleep(1)
    log = open(os.path.join(WORK, "api.log")).read()
    corpos = "\n".join(CORPOS)
    print("=== 5. log da API (%d linhas) ===" % log.count("\n"))
    for s in ("Cliente Ficticio Vigia", "Ficticio", "12345678900", "123.456.789-00", "***.*56.7**-**",
              "20912345678", "91234-5678", "912345678", "*******5678", "vigia.f45", "VIGIA.F45",
              "Rua Ficticia", "98765abc432", "209123456", "sem-arroba", "55566677788", "ZZZ9Z99",
              "zzz-9z99", "OR 1=1", "Duplicate entry", "Exception:", "\tat "):
        print("log   ocorrencias de %-26r = %d" % (s, log.count(s)))
    for nome, s in (("senha do usuario", SENHA), ("JWT_SECRET", JWT_SECRET),
                    ("token do login", token), ("senha do banco", DBPASS)):
        print("log   ocorrencias de %-26s = %d" % (nome, log.count(s)))
    print("--- corpos de resposta de erro e de busca ---")
    for s in ("98765abc432", "209123456", "sem-arroba", "55566677788", "zzz-9z99",
              "VIGIA.F45", "Vigia.F45", "Exception", "at br.com", "org.springframework"):
        print("corpo ocorrencias de %-22r = %d" % (s, corpos.count(s)))
    print("--- linhas de log de cliente e veiculo (usuarioId omitido) ---")
    vistos = dict()
    for linha in log.splitlines():
        for marca in (" clientes.", " veiculos.", "Erro inesperado"):
            i = linha.find(marca)
            if i >= 0:
                chave = linha[i:].strip().split(" usuarioId=")[0]
                vistos[chave] = vistos.get(chave, 0) + 1
    for chave in sorted(vistos):
        print("%3d  %s" % (vistos[chave], chave))


def sondar():
    uid, token, cid, vid = preparar()
    sondar_jwt(uid, token, cid, vid)
    sondar_erros(token, cid)
    conferir_log(token)


if __name__ == "__main__":
    main()
