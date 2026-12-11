# Enciclolixo

O Enciclolixo é uma aplicação web para compartilhar memes e mídias. A Memeflix
é um catálogo de itens publicados por moderadores, com miniaturas, descrições
e mídias aprovadas. Usuários autenticados também publicam posts na comunidade.

## Funcionalidades

- cadastro, login e sessão com cookie HttpOnly;
- perfil com edição de nome, bio e foto;
- posts da comunidade com título, descrição e mídia opcional para usuários
  autenticados;
- catálogo Memeflix com descrição e mídia, publicado somente por moderadores;
- fila de moderação para aprovar ou rejeitar mídias pendentes; rejeitar remove
  a mídia e mantém o post associado;
- comentários e curtidas nos posts da comunidade, com contagem e estado
  individual das curtidas;
- edição e exclusão dos próprios posts; moderadores também podem excluir posts
  da comunidade;
- configurações e exclusão da própria conta.

## Publicações

Em `posts.html`, qualquer usuário autenticado pode publicar na comunidade com
título e descrição e anexar uma mídia opcional. Comentários e curtidas continuam
disponíveis nesse espaço. Em `index.html`, moderadores podem adicionar itens ao
catálogo Memeflix com descrição e imagem ou vídeo, sem título, comentários ou
curtidas. O título desses itens é salvo como `NULL`; as mídias ficam pendentes
até a aprovação de um moderador.

## Tecnologias

- HTML, CSS e JavaScript;
- Node.js, Express e MySQL;
- bcrypt e JWT para autenticação;
- Multer e Cloudinary para uploads.

## Requisitos

- Node.js e npm;
- servidor MySQL;
- conta Cloudinary para os recursos de mídia.

## Instalação e configuração

Na raiz do projeto, instale as dependências:

```bash
npm install
```

Crie `server/src/.env` localmente e configure:

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=enciclolixo
JWT_SECRET=gere_um_segredo_longo_e_aleatorio
NODE_API_URL=http://localhost:3000

CLOUD_NAME=seu_cloud_name
API_KEY=sua_api_key
API_SECRETE=sua_api_secret

USER_ROOT=moderador_root
USER_ROOT_EMAIL=root@example.com
USER_ROOT_PASSWORD=uma_senha_forte
```

Não compartilhe nem versione o `.env`. Use valores próprios; não coloque
credenciais reais em exemplos ou no repositório. `USER_ROOT`,
`USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD` precisam estar configuradas juntas.
O frontend usa a mesma origem em que foi aberto para chamar a API. Se o
frontend e a API forem publicados em origens diferentes, configure
`NODE_API_URL` com a origem exata do frontend, incluindo protocolo e porta.
Quando o servidor inicia, cria ou atualiza essa conta e garante que ela tenha
papel de moderador. A senha é salva com bcrypt.

Prepare o banco MySQL e aplique os arquivos SQL necessários de
[`docs/sql/`](docs/sql/), conforme o schema existente. As instruções e a ordem
de aplicação estão em [Banco de dados](docs/banco-de-dados.md). Em bancos já
existentes, aplique `docs/sql/post_types.sql` uma única vez para separar os
posts antigos como itens do catálogo Memeflix; o título desses itens passa a
ser `NULL`.

## Executar

Inicie o servidor na raiz do projeto:

```bash
npm start
```

A aplicação fica disponível em <http://localhost:3000>. Para parar o servidor,
use `Ctrl+C`.

## Testes

Os testes da API usam uma conta que já exista no banco e esteja configurada por
variáveis de ambiente:

```bash
TEST_EMAIL="usuario@example.com" \
TEST_PASSWORD="senha_do_usuario" \
node --test server/tests/apiTests.js
```

Para executar o teste de criação de post da comunidade, use as mesmas
variáveis com:

```bash
TEST_EMAIL="usuario@example.com" \
TEST_PASSWORD="senha_do_usuario" \
node --test server/tests/postsTests.js
```

O usuário pode ser comum ou moderador. Para upload de mídia, também são
necessários `TEST_POST_ID` de um post pertencente ao usuário autenticado e
`TEST_MEDIA_PATH` apontando para um arquivo de imagem ou vídeo válido:

```bash
TEST_EMAIL="moderador@example.com" \
TEST_PASSWORD="senha_do_moderador" \
TEST_POST_ID="1" \
TEST_MEDIA_PATH="./server/tests/media/imagem.jpg" \
node --test server/tests/mediaTests.js
```

O servidor precisa estar rodando e o Cloudinary configurado para executar o
teste de upload. Mais detalhes em [Testes do backend](server/tests/tests.md).

## Estrutura

```text
public/   páginas, estilos, scripts e arquivos públicos
server/   aplicação Express, rotas, middlewares e testes
docs/     documentação, roadmap e arquivos SQL
```

## Documentação

- [Código de Conduta](CODE_OF_CONDUCT.md)
- [Arquitetura](docs/arquitetura.md)
- [Autenticação](docs/authLogica.md)
- [Funcionalidades](docs/funcionalidades.md)
- [API](docs/api.md)
- [Banco de dados e schema](docs/banco-de-dados.md)
- [Roadmap](docs/roadmap.md)
- [Testes do backend](server/tests/tests.md)
- [Como contribuir](CONTRIBUTING.md)

Consulte o [roadmap](docs/roadmap.md) para as demais pendências.
