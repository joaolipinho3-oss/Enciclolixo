# Testes do backend

Este arquivo explica como executar os testes da API enquanto o
`autoCommit.js` monitora e salva as alterações em commits.

## Pré-requisitos

Antes de começar:

1. Esteja na raiz do projeto.
2. Tenha as dependências instaladas.
3. Tenha um banco de dados configurado no arquivo de ambiente.
4. Tenha pelo menos um commit criado no repositório Git.

O `autoCommit.js` precisa estar em um repositório Git com um commit inicial.

## Iniciar o servidor

Em um terminal, execute:

```bash
npm start
```

Por padrão, a API ficará disponível em:

```text
http://localhost:3000
```

Mantenha esse terminal aberto enquanto os testes forem executados.

## Iniciar o autoCommit

Em outro terminal, na raiz do projeto, execute:

```bash
node server/autoCommit.js test "testes do backend"
```

O primeiro argumento (`test`) representa o tipo do commit.
Os argumentos seguintes formam a descrição do commit.

Ao iniciar, o programa começa a monitorar as alterações do repositório.
A cada 30 segundos, ele verifica os arquivos modificados.

O `autoCommit.js` cria commits parciais quando as alterações atingem o limite
de 50 linhas adicionadas ou removidas. O restante é salvo quando a execução é
finalizada.

## Executar os testes

Com o servidor e o `autoCommit.js` em execução, abra um terceiro terminal e
execute:

```bash
TEST_EMAIL="usuario@email.com" \
TEST_PASSWORD="sua-senha" \
node --test server/tests/api.test.js
```

Substitua os valores por um usuário existente no banco de dados.

Se a API estiver em outra porta ou endereço, defina `API_URL`:

```bash
API_URL="http://localhost:4000" \
