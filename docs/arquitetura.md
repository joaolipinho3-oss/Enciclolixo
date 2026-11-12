# Arquitetura

O projeto é dividido entre interface web, API Express e banco MySQL.

## Front-end

- `public/html/`: páginas inicial, cadastro, posts, perfil, configurações e
  termos;
- `public/CSS/`: estilos compartilhados e estilos por página;
- `public/javascript/`: autenticação, feed, publicação, interações e
  configurações;
- `public/Photos/`: fotos de perfil enviadas ao servidor.

## Back-end

- `server/src/server.js`: inicializa o moderador root e inicia o servidor na
  porta `3000`;
- `server/src/application.js`: configura Express, CORS, cookies, arquivos
  estáticos e registra as rotas;
- `server/src/routes/auth.js`: login, sessão atual e logout;
- `server/src/routes/usuarios.js`: cadastro e gerenciamento de conta;
- `server/src/routes/medias.js`: upload, consulta, aprovação, edição e exclusão
  de mídias;
- `server/middleware/posts.js`: posts, comentários e curtidas;
- `server/middleware/routesProtector.js`: autenticação, propriedade de recursos
  e autorização de moderador;
- `server/src/config/db.js`: pool de conexões MySQL e carregamento do `.env`.

## Inicialização

O servidor carrega as configurações de `server/src/.env`. Antes de aceitar
requests, cria ou promove a conta root definida por `USER_ROOT`,
`USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD`. O restante da configuração inclui a
conexão MySQL, `JWT_SECRET` e as credenciais do Cloudinary.

## Fluxo de uma ação

1. O usuário interage com uma página.
2. O JavaScript envia um request à API, incluindo cookies quando necessário.
3. O Express executa os middlewares de autenticação e autorização aplicáveis.
4. A rota valida os dados e consulta ou altera o banco.
5. Para mídia, o servidor também pode enviar ou remover o arquivo no Cloudinary.
6. A API responde e a interface atualiza a página ou apresenta o resultado.

## Publicação e feed da Memeflix

Somente um moderador autenticado pode criar um post. Na página inicial, o
moderador preenche título, descrição e escolhe uma imagem ou vídeo. O post é
criado e a mídia é enviada separadamente; o upload só é permitido para um post
do próprio moderador.

Mídias novas ficam `pending`. Um moderador pode consultar a fila e aprová-las;
o feed retorna somente posts de moderadores com pelo menos uma mídia
`approved`, junto das URLs aprovadas.
