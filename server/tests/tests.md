# Testes do backend

Aqui ficam os testes da API e o arquivo que ajuda a fazer os requests.

## Arquivos

- `apiTests.js`: testa as rotas do backend;
- `postsTests.js`: testa a criação de posts;
- `moderatorPostDeleteTests.js`: testa exclusão moderada de posts comuns;
- `roleManagementTests.js`: testa a autorização para gerenciar papéis;
- `mediaTests.js`: testa o upload de uma imagem ou vídeo;
- `requestTests.js`: faz os requests e lê as respostas.

## Antes de começar

Confira se:

- você está na pasta principal do projeto;
- as dependências já foram instaladas;
- o banco de dados está configurado;
- as variáveis do Cloudinary estão configuradas no ambiente;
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

### Teste de posts

Para testar a criação de um post, use:

```bash
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
node --test server/tests/postsTests.js
```

O teste faz login, cria um post autenticado, confere os dados iniciais de
curtidas no feed e no perfil, verifica a atualização após curtir e remove a
curtida antes de encerrar.

### Teste de gerenciamento de papéis

Antes de atualizar um banco existente, aplique `docs/sql/user_roles.sql` para
adicionar `root` ao enum `users.role`. O teste de API usa uma conta root já
configurada e cria uma conta comum descartável:

```bash
TEST_ROOT_EMAIL="root@test.com" \
TEST_ROOT_PASSWORD="senha_do_root" \
node --test server/tests/roleManagementTests.js
```

Os testes locais de autorização do middleware também rodam sem credenciais.

Para testar a exclusão por moderação, configure as credenciais de uma conta
moderadora. O teste cria duas contas comuns descartáveis, verifica que a segunda
não pode apagar o post da primeira e então confirma a remoção pelo moderador:

Antes desse teste, aplique `docs/sql/post_media_deletion_jobs.sql` se ainda não
existir a tabela de fila de limpeza no banco.

```bash
TEST_MODERATOR_EMAIL="moderador@test.com" \
TEST_MODERATOR_PASSWORD="senha_do_moderador" \
node --test server/tests/moderatorPostDeleteTests.js
```

### Teste de upload de mídia

O teste de mídia precisa de:

- um usuário existente no banco;
- um post criado por esse mesmo usuário;
- o ID desse post;
- um arquivo de imagem ou vídeo válido;
- as configurações do Cloudinary.

Execute o teste informando `TEST_POST_ID` e `TEST_MEDIA_PATH`. Para executar
também o teste de rejeição, informe as credenciais de uma conta moderadora em
`TEST_MODERATOR_EMAIL` e `TEST_MODERATOR_PASSWORD`:

```bash
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
TEST_POST_ID="1" \
TEST_MEDIA_PATH="./server/tests/media/imagem.jpg" \
TEST_MODERATOR_EMAIL="moderador@test.com" \
TEST_MODERATOR_PASSWORD="senha_do_moderador" \
node --test server/tests/mediaTests.js
```

`TEST_POST_ID` deve ser o ID de um post da comunidade pertencente ao usuário
informado em `TEST_EMAIL`; o teste valida esse requisito antes do upload. O
arquivo indicado por `TEST_MEDIA_PATH` deve existir e ter um tipo aceito pela
API, como `.jpg`, `.png` ou `.mp4`. Usuários comuns podem anexar mídia aos
próprios posts da comunidade; a aprovação continua restrita a moderadores.

Se a API estiver em outro endereço, inclua `API_URL`:

```bash
API_URL="http://localhost:4000" \
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
TEST_POST_ID="1" \
TEST_MEDIA_PATH="./server/tests/media/imagem.jpg" \
node --test server/tests/mediaTests.js
```

Esse teste:

1. faz login em `/auth/login`;
2. guarda o cookie de autenticação;
3. envia o arquivo no campo `media` e o ID no campo `post_id`;
4. faz upload para `/medias`;
5. se as credenciais do moderador forem informadas, valida a rejeição da mídia
   sem excluir o post associado;
6. encerra as sessões em `/auth/logout`.

Não defina manualmente o cabeçalho `Content-Type` nesse teste. O `FormData`
gera automaticamente o `boundary` necessário para o upload.

## Foto de perfil

Para validar que a atualização de foto retorna uma URL do Cloudinary, configure
`TEST_PROFILE_PHOTO_PATH` com uma imagem JPG, PNG ou WebP válida e execute:

```bash
TEST_PROFILE_PHOTO_PATH="./server/tests/media/profile.png" \
node --test server/tests/profilePhotoTests.js
```

Esse teste cria uma conta descartável, envia a foto ao endpoint autenticado e
exclui a conta ao final.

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
- o logout funciona;
- a criação de posts autenticados funciona;
- o upload autenticado de uma mídia funciona.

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

Para testar a mídia:

```bash
TEST_EMAIL="email@test.com" \
TEST_PASSWORD="@Senha123" \
TEST_POST_ID="1" \
TEST_MEDIA_PATH="./server/tests/media/imagem.jpg" \
node --test server/tests/mediaTests.js
```
Para testar cadastro:

```bash
TEST_NOVO_EMAIL="novo@test.com" \
TEST_NOVO_PASSWORD="@Senha123" \
TEST_NOVO_USUARIO="novo_usuario" \
TEST_NOVA_BIO_USUARIO="Esta é a nova biografia do novo usuário." \
node --test server/tests/cadastroTests.js
```

Depois, no terminal 2:

```text
final
```

Antes de ligar o `autoCommit.js`, confira o `git status`.
Ele usa `git add -A`, então pode incluir todas as alterações pendentes.
