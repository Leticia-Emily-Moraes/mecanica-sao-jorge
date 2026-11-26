#!/bin/bash
# Sondagem F45 rodada 4: erros e bordas de Clientes e Veiculos contra a API real.
B=http://localhost:18080/api/v1
cpf() { # gera CPF valido a partir de 9 digitos
  local d=$1 s=0 i r1 r2
  for i in $(seq 0 8); do s=$((s + ${d:$i:1} * (10 - i))); done
  r1=$(( (s * 10 % 11) % 10 )); d="$d$r1"; s=0
  for i in $(seq 0 9); do s=$((s + ${d:$i:1} * (11 - i))); done
  r2=$(( (s * 10 % 11) % 10 )); echo "$d$r2"
}
req() { # titulo metodo url [token] [corpo]
  local t=$1 m=$2 u=$3 tok=$4 body=$5
  local args=(-s -o /tmp/f45body -w "%{http_code} %{content_type}" -X "$m" "$u")
  [ -n "$tok" ] && args+=(-H "Authorization: Bearer $tok")
  [ -n "$body" ] && args+=(-H "Content-Type: application/json" -d "$body")
  local out; out=$(curl "${args[@]}")
  echo "### $t -> $out"; head -c 400 /tmp/f45body; echo
}
TOKEN=$(curl -s -X POST $B/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"f45@oficina.test","senha":"Senha-Teste-1"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
[ ${#TOKEN} -gt 50 ] && echo "login ok (token ${#TOKEN} chars)" || { echo "login falhou"; exit 1; }
EXPIRED="eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwiZXhwIjoxMDAwMDAwMDAwfQ.assinatura-invalida"

echo "=== 401 ==="
req "GET clientes sem token" GET $B/clientes
req "GET clientes token lixo" GET $B/clientes "abc"
req "GET clientes token expirado/invalido" GET $B/clientes "$EXPIRED"
req "GET veiculo sem token" GET $B/veiculos/1
req "POST cliente sem token" POST $B/clientes "" '{"nome":"X"}'

CPF1=$(cpf 111444777)
echo "=== criar cliente ==="
req "POST cliente ok" POST $B/clientes "$TOKEN" "{\"nome\":\"Cliente Teste\",\"telefone\":\"(11) 98765-4321\",\"cpf\":\"$CPF1\"}"
ID=$(sed 's/.*"id":\([0-9]*\).*/\1/' /tmp/f45body)
req "POST cliente CPF repetido (409)" POST $B/clientes "$TOKEN" "{\"nome\":\"Outro\",\"telefone\":\"(11) 98765-4322\",\"cpf\":\"$CPF1\"}"
req "POST cliente CPF digito errado" POST $B/clientes "$TOKEN" '{"nome":"A","telefone":"(11) 98765-4321","cpf":"111.444.777-00"}'
req "POST cliente CPF so zeros" POST $B/clientes "$TOKEN" '{"nome":"A","telefone":"(11) 98765-4321","cpf":"00000000000"}'
req "POST cliente CPF letras" POST $B/clientes "$TOKEN" '{"nome":"A","telefone":"(11) 98765-4321","cpf":"abc"}'
req "POST cliente corpo vazio {}" POST $B/clientes "$TOKEN" '{}'
req "POST cliente JSON malformado" POST $B/clientes "$TOKEN" '{"nome":'
req "POST cliente sem corpo" POST $B/clientes "$TOKEN"
req "POST cliente content-type texto" POST $B/clientes "$TOKEN" 'nome=a'
req "POST cliente nome so espacos" POST $B/clientes "$TOKEN" '{"nome":"   ","telefone":"(11) 98765-4321"}'
req "POST cliente telefone invalido" POST $B/clientes "$TOKEN" '{"nome":"A","telefone":"123"}'
req "POST cliente email invalido" POST $B/clientes "$TOKEN" '{"nome":"A","telefone":"(11) 98765-4321","email":"x"}'
req "POST cliente nome 300 chars" POST $B/clientes "$TOKEN" "{\"nome\":\"$(printf 'a%.0s' $(seq 1 300))\",\"telefone\":\"(11) 98765-4321\"}"
req "POST cliente campo desconhecido" POST $B/clientes "$TOKEN" '{"nome":"A","telefone":"(11) 98765-4321","perfil":"ADMIN","id":99}'

echo "=== detalhe / editar ==="
req "GET cliente ok" GET $B/clientes/$ID "$TOKEN"
req "GET cliente 999999 (404)" GET $B/clientes/999999 "$TOKEN"
req "GET cliente id=abc (400)" GET $B/clientes/abc "$TOKEN"
req "GET cliente id=0" GET $B/clientes/0 "$TOKEN"
req "GET cliente id=-1" GET $B/clientes/-1 "$TOKEN"
req "GET cliente id enorme" GET $B/clientes/99999999999999999999 "$TOKEN"
req "PUT cliente 999999 (404)" PUT $B/clientes/999999 "$TOKEN" '{"nome":"A","telefone":"(11) 98765-4321"}'
req "PUT cliente corpo invalido" PUT $B/clientes/$ID "$TOKEN" '{"nome":""}'
req "PUT cliente ok" PUT $B/clientes/$ID "$TOKEN" "{\"nome\":\"Cliente Editado\",\"telefone\":\"(11) 98765-4321\",\"cpf\":\"$CPF1\"}"
req "DELETE cliente (sem rota)" DELETE $B/clientes/$ID "$TOKEN"
req "PATCH cliente (sem rota)" PATCH $B/clientes/$ID "$TOKEN" '{}'

echo "=== listagem / paginacao ==="
req "GET lista padrao" GET "$B/clientes" "$TOKEN"
req "GET lista page=-1" GET "$B/clientes?page=-1" "$TOKEN"
req "GET lista page=abc" GET "$B/clientes?page=abc" "$TOKEN"
req "GET lista size=0" GET "$B/clientes?size=0" "$TOKEN"
req "GET lista size=1000" GET "$B/clientes?size=1000" "$TOKEN"
req "GET lista size=-5" GET "$B/clientes?size=-5" "$TOKEN"
req "GET lista page=99999" GET "$B/clientes?page=99999" "$TOKEN"
req "GET lista sort=senha (campo inexistente)" GET "$B/clientes?sort=senha,asc" "$TOKEN"
req "GET lista sort=nome,xx" GET "$B/clientes?sort=nome,xx" "$TOKEN"
req "GET lista busca %" GET "$B/clientes?busca=%25" "$TOKEN"
req "GET lista busca aspas" GET "$B/clientes?busca=%27%20OR%201%3D1--" "$TOKEN"
req "GET lista busca 1 char" GET "$B/clientes?busca=a" "$TOKEN"
req "GET lista busca por CPF" GET "$B/clientes?busca=$CPF1" "$TOKEN"

echo "=== veiculos ==="
req "POST veiculo ok" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"ABC1D23","marca":"Fiat","modelo":"Uno","ano":2015}'
VID=$(sed 's/.*"id":\([0-9]*\).*/\1/' /tmp/f45body)
req "POST veiculo placa repetida" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"abc1d23","marca":"Fiat","modelo":"Uno","ano":2015}'
req "POST veiculo placa invalida" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"AAAA111","marca":"Fiat","modelo":"Uno","ano":2015}'
req "POST veiculo placa curta" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"AB1","marca":"Fiat","modelo":"Uno","ano":2015}'
req "POST veiculo placa antiga ok" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"ABC-1234","marca":"VW","modelo":"Gol","ano":2010}'
req "POST veiculo ano futuro" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"BRA2E19","marca":"VW","modelo":"Gol","ano":2999}'
req "POST veiculo ano 1800" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"BRA2E19","marca":"VW","modelo":"Gol","ano":1800}'
req "POST veiculo ano texto" POST $B/clientes/$ID/veiculos "$TOKEN" '{"placa":"BRA2E19","marca":"VW","modelo":"Gol","ano":"abc"}'
req "POST veiculo cliente inexistente (404)" POST $B/clientes/999999/veiculos "$TOKEN" '{"placa":"BRA2E19","marca":"VW","modelo":"Gol","ano":2010}'
req "POST veiculo corpo vazio" POST $B/clientes/$ID/veiculos "$TOKEN" '{}'
req "GET veiculos do cliente" GET $B/clientes/$ID/veiculos "$TOKEN"
req "GET veiculos cliente inexistente" GET $B/clientes/999999/veiculos "$TOKEN"
req "GET veiculos size=0" GET "$B/clientes/$ID/veiculos?size=0" "$TOKEN"
req "GET veiculo ok" GET $B/veiculos/$VID "$TOKEN"
req "GET veiculo 999999" GET $B/veiculos/999999 "$TOKEN"
req "GET veiculo id=abc" GET $B/veiculos/abc "$TOKEN"
req "PUT veiculo 999999" PUT $B/veiculos/999999 "$TOKEN" '{"placa":"ABC1D24","marca":"Fiat","modelo":"Uno","ano":2015}'
req "PUT veiculo placa de outro" PUT $B/veiculos/$VID "$TOKEN" '{"placa":"ABC1234","marca":"Fiat","modelo":"Uno","ano":2015}'
req "PUT veiculo corpo invalido" PUT $B/veiculos/$VID "$TOKEN" '{"placa":""}'
req "OPTIONS/HEAD GET /actuator" GET http://localhost:18080/actuator/env
req "rota inexistente" GET $B/nada "$TOKEN"
req "metodo nao permitido" PUT $B/clientes "$TOKEN" '{}'
