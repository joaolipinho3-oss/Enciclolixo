# Banco de dados

O projeto usa MySQL. A conexão é configurada em
`server/src/config/db.js`.

Os dados de acesso devem ficar no arquivo `.env`. Esse arquivo não deve ser
enviado para o GitHub.

Antes de criar ou mudar uma tabela, verifique:

- quais dados precisam ser salvos;
- qual usuário é dono do dado;
- quais campos são obrigatórios;
- se existe alguma regra para evitar dados repetidos;
- quais rotas vão usar a tabela.

Quando o banco mudar, explique neste arquivo quais tabelas ou campos foram
alterados.

## Posts

A tabela [`docs/sql/posts.sql`](./sql/posts.sql) cria os posts relacionados ao
usuário autor por `author_id`. A exclusão do usuário remove seus posts por
`ON DELETE CASCADE`; o servidor ainda exige que o autor autenticado seja o
mesmo dono para editar ou excluir um post.

## Comentários e curtidas

O arquivo [`docs/sql/interactions.sql`](./sql/interactions.sql) cria:

- `comments`, relacionando cada comentário a um post e a um usuário;
- `post_likes`, usando a chave primária composta `(post_id, user_id)` para
  impedir curtidas repetidas.

Ambas as tabelas removem seus registros automaticamente quando o post ou o
usuário relacionado é excluído.
