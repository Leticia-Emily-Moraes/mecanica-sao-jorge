#!/bin/bash
B=http://localhost:18080/api/v1
T=$(curl -s -X POST $B/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"f45@oficina.test","senha":"Senha-Teste-1"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')
curl -s -w ' [%{http_code}]\n' -X PUT $B/clientes/999999 -H "Authorization: Bearer $T" \
  -H 'Content-Type: application/json' \
  -d '{"nome":"A","telefone":"(11) 98765-4321","cpf":"11144477735"}' | cut -c1-300
