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

## 3. Rodar os testes

Abra um terceiro terminal e rode:

```bash
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
node --test server/tests/apiTests.js
```

Use o email e a senha de um usuário que já existe no banco.

Se a API estiver em outro endereço, informe `API_URL`:

```bash
API_URL="http://localhost:4000" \
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
node --test server/tests/apiTests.js
```

## O que é testado

Os testes conferem se:

- o login funciona;
- o login sem autenticação é bloqueado;
- os dados do usuário logado aparecem;
- os posts podem ser listados;
- posts sem título ou conteúdo são rejeitados;
- comentários inválidos são rejeitados;
- as mídias podem ser listadas;
- filtros de mídia inválidos são rejeitados;
- o logout funciona.

Também foram testados manualmente:

- upload de uma imagem no Cloudinary;
- upload de um vídeo no Cloudinary;
- troca de uma imagem;
- exclusão da imagem no banco e no Cloudinary;
- confirmação da pasta `enciclolixo/media`.

Se aparecer `pass`, o teste passou.
Se aparecer `fail`, veja a mensagem para descobrir o que deu errado.

## 4. Finalizar o autoCommit

Depois que os testes terminarem, volte ao terminal do `autoCommit.js` e digite:

```text
final
```

Isso faz o programa:

1. parar de olhar as alterações;
2. salvar o que ainda falta;
3. criar o commit final;
4. encerrar.

## Parar sem finalizar

Para parar o `autoCommit.js` sem criar o commit final, use:

```text
Ctrl+C
```

As alterações que ainda não foram salvas continuarão no projeto.

## Conferir se deu certo

Veja os últimos commits:

```bash
git --no-pager log --oneline -10
```

Veja se ainda há arquivos alterados:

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
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
node --test server/tests/apiTests.js
```

Depois, no terminal 2:

```text
final
```

Antes de ligar o `autoCommit.js`, confira o `git status`.
Ele usa `git add -A`, então pode incluir todas as alterações pendentes.
