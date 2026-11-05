# Testes do backend

Aqui ficam os testes da API e o arquivo que ajuda a fazer os requests.

## Arquivos

- `apiTests.js`: testa as rotas do backend;
- `requestTests.js`: faz os requests e lê as respostas.

## Antes de começar

Confira se:

- você está na pasta principal do projeto;
- as dependências já foram instaladas;
- o banco de dados está configurado;
- o projeto já tem pelo menos um commit.

## 1. Ligar o servidor

Abra um terminal e rode:

```bash
npm start
```

O servidor deve ficar em:

```text
http://localhost:3000
```

Deixe esse terminal aberto.

## 2. Ligar o autoCommit

Abra outro terminal e rode:

```bash
node server/autoCommit.js test "testes do backend"
```

Agora o `autoCommit.js` fica olhando as alterações do projeto.
Ele verifica os arquivos a cada 30 segundos.

Quando houver muitas linhas alteradas, ele pode criar um commit parcial.
O restante será salvo quando você finalizar.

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
