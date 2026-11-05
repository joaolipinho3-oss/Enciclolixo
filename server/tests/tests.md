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
TEST_EMAIL="usuario@email.com" \
TEST_PASSWORD="sua-senha" \
node --test server/tests/api.test.js
```

## O que os testes verificam

Os testes devem verificar:

- login com credenciais válidas;
- rejeição de login inválido;
- criação e leitura do cookie de autenticação;
- acesso à sessão em `GET /auth/me`;
- bloqueio de rotas protegidas sem autenticação;
- listagem de posts;
- validação de posts sem título ou conteúdo;
- validação de comentários;
- listagem de mídias;
- validação do parâmetro `post_id`;
- logout.

O arquivo `requestTests.js` contém apenas funções auxiliares. Ele fornece:

- `request`, para realizar requests HTTP;
- `cookieHeader`, para preparar cookies de autenticação.

## Finalizar e salvar os commits

Depois que os testes terminarem, volte ao terminal onde o `autoCommit.js` está
rodando e digite:

```text
final
```

O programa irá:

1. interromper o monitoramento periódico;
2. salvar as alterações pendentes;
3. criar o commit final;
4. encerrar a execução.

Não feche o terminal nem pressione `Ctrl+C` antes de digitar `final`, caso
queira que o bloco final seja criado automaticamente.

## Interromper sem finalizar

Para interromper o monitoramento sem concluir o bloco final, pressione:

```text
Ctrl+C
```

Nesse caso, alterações ainda não salvas pelo `autoCommit.js` podem permanecer
no diretório de trabalho.

## Conferir os commits criados

Depois da finalização, confira o histórico:

```bash
git --no-pager log --oneline -10
```

Confira também se ainda existem alterações pendentes:

```bash
git status
```

## Fluxo completo

Terminal 1:

```bash
npm start
```

Terminal 2:

```bash
node server/autoCommit.js test "testes do backend"
```

Terminal 3:

```bash
TEST_EMAIL="usuario@email.com" \
TEST_PASSWORD="sua-senha" \
node --test server/tests/api.test.js
```

Depois dos testes, no terminal 2:

```text
final
```

O `autoCommit.js` adiciona todas as alterações encontradas com `git add -A`.
Por isso, confira o `git status` antes de iniciar o monitoramento para evitar
que alterações não relacionadas sejam incluídas nos commits.
