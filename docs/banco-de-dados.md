# Banco de dados

O projeto usa MySQL.

A conexão fica em `server/src/config/db.js`.
Os dados de acesso ficam no `.env`.

Nunca envie o `.env` para o GitHub.
O projeto usa MySQL.

A conexão fica em `server/src/config/db.js`.
Os dados de acesso ficam no `.env`.

Nunca envie o `.env` para o GitHub.

## Antes de mudar uma tabela

Confira:
## Antes de mudar uma tabela

Confira:

- o que precisa ser salvo;
- quem é o dono do dado;
- o que precisa ser salvo;
- quem é o dono do dado;
- quais campos são obrigatórios;
- se dados repetidos devem ser bloqueados;
- se dados repetidos devem ser bloqueados;
- quais rotas vão usar a tabela.

Depois da mudança, explique aqui o que foi alterado.

## Posts

O arquivo [`sql/posts.sql`](./sql/posts.sql) mostra a estrutura dos posts.
No banco atual, cada post usa `author` para guardar o ID do usuário que criou.
O campo `type` é obrigatório e os posts comuns usam o valor `text`.

Quando um usuário é excluído, seus posts também podem ser excluídos.
Para editar ou apagar, o usuário precisa ser o dono do post.

## Comentários e curtidas

O arquivo [`sql/interactions.sql`](./sql/interactions.sql) cria:

- `comments`: comentários ligados a posts e usuários;
- `post_likes`: curtidas ligadas a posts e usuários.

A chave de `post_likes` impede curtidas repetidas.
Comentários e curtidas relacionados podem ser removidos quando o post ou o
usuário é excluído.

## Mídias

A tabela `media` guarda o link do arquivo no Cloudinary.
O campo `public_id` guarda o identificador usado para trocar ou excluir o
arquivo no Cloudinary.

Cada mídia precisa de um `post_id`.
A mídia também guarda o tipo do arquivo e o status, que começa como `pending`.
Somente moderadores podem enviar mídias. Elas só aparecem no feed depois que
um moderador aprova o envio e o status passa para `approved`.

Os arquivos são enviados para:

```text
enciclolixo/media
```

Para adicionar esse campo em um banco que já existe, rode:

```bash
mysql -u seu_usuario -p seu_banco < docs/sql/media.sql
```

## Moderação

O arquivo [`sql/moderation.sql`](./sql/moderation.sql) adiciona o papel `role`
à tabela `users` (novos usuários começam como `user`) e permite os status
`pending` e `approved` para mídias. Rode-o uma vez em um banco existente:

```bash
mysql -u seu_usuario -p seu_banco < docs/sql/moderation.sql
```

Para conceder o papel de moderador, atualize a conta diretamente no banco,
usando o ID correto:

```sql
UPDATE users SET role = 'moderator' WHERE id = ID_DO_USUARIO;
```

Não existe rota pública para alterar papéis. Moderadores podem consultar a fila
em `GET /medias/pending` e aprovar uma mídia com `PUT /medias/:id/approve`.
O `GET /posts` retorna apenas posts de moderadores que tenham pelo menos uma
mídia aprovada, incluindo as URLs das mídias aprovadas.
