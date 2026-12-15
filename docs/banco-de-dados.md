# Banco de dados

O projeto usa MySQL e um pool de conexões definido em
`server/src/config/db.js`. A configuração local vem de `server/src/.env`. Não
versione esse arquivo nem compartilhe seus valores.

## Tabelas usadas

- `users`: contas, hash de senha, dados de perfil e papel (`user`,
  `moderator` ou `root`);
- `posts`: autor, título opcional, descrição, tipo (`community` ou `catalog`),
  categoria e datas de criação/atualização;
- `media`: post associado, URL, identificador do Cloudinary, tipo e estado de
  moderação (`pending`, `approved` ou `rejected`);
- `comments`: comentários ligados a post e usuário;
- `post_likes`: curtidas ligadas a post e usuário; a chave composta impede
  curtidas repetidas;
- `post_media_deletion_jobs`: fila durável para remover do Cloudinary mídias de
  posts excluídos.

As tabelas de posts, comentários, curtidas e mídias usam chaves estrangeiras
para relacionar os registros. Confira os arquivos em [`sql/`](sql/) antes de
alterar o schema.

## SQL e banco existente

Os arquivos SQL em `sql/` são alterações de schema que devem ser aplicadas
conforme a situação do banco. As migrações `media.sql` e `moderation.sql` são
para bancos que ainda não possuem as respectivas colunas; não as execute
repetidamente, pois `ALTER TABLE ... ADD COLUMN` falha quando a coluna já
existe.

Para criar um banco de produção vazio com o schema atual, siga
[`banco-de-dados-producao.md`](banco-de-dados-producao.md) e execute
[`sql/production_database.sql`](sql/production_database.sql). Não execute esse
script sobre um banco existente.

Em bancos existentes, `post_categories.sql` adiciona a coluna `category`
utilizada pelas rotas de posts e catálogo. Execute-a uma única vez somente se
essa coluna ainda não existir.

O fluxo de upload direto do Cloudinary requer `media.public_id` único. Antes de
aplicar `media_public_id_unique.sql` em um banco existente, verifique se há
identificadores repetidos; resolva eventuais duplicatas antes de criar o índice.

```sql
SELECT public_id, COUNT(*) AS occurrences
FROM media
WHERE public_id IS NOT NULL
GROUP BY public_id
HAVING COUNT(*) > 1;
```

Exemplo de execução:

```bash
mysql -u seu_usuario -p seu_banco < docs/sql/media.sql
```

`posts.sql` descreve a estrutura usada pela API para criar a tabela `posts`.
Antes de aplicá-lo, confirme que a tabela `users` já existe e que não há uma
tabela `posts` anterior com schema diferente. Para bancos existentes, aplique
`post_types.sql` uma única vez: os posts que já existiam passam a ser itens do
catálogo, com título `NULL`, preservando sua descrição e mídia.

## Papéis e moderador root

`docs/sql/moderation.sql` adiciona o papel `role` e os estados de moderação de
mídia. Contas cadastradas começam como `user`. Na inicialização, o servidor
cria ou atualiza a conta indicada por `USER_ROOT`, `USER_ROOT_EMAIL` e
`USER_ROOT_PASSWORD`, atribuindo o papel `root`.

Em bancos que já possuem a coluna `role`, aplique
`docs/sql/user_roles.sql` uma única vez para habilitar o papel `root`. Em banco
novo, os scripts de criação já incluem essa opção.

Para bancos que já executaram `moderation.sql`, aplique
`docs/sql/media_rejection.sql` uma vez para habilitar o estado `rejected`,
usado para novas tentativas de remoção quando o Cloudinary estiver indisponível.

Antes de atualizar o servidor para enviar fotos de perfil ao Cloudinary, aplique
`docs/sql/profile_photo_cloudinary.sql` uma vez. Essa migração adiciona o campo
`users.profile_photo_public_id`, usado para substituir e remover o asset remoto.

Antes de habilitar a exclusão de posts com mídias, aplique
`docs/sql/post_media_deletion_jobs.sql` uma vez. A tabela guarda a fila durável
de remoção dos assets do Cloudinary; o servidor tenta processá-la imediatamente
e repete automaticamente as tentativas pendentes a cada 30 segundos.

Não existe rota pública para alterar papéis. A conta root pode promover contas
comuns a moderador ou voltar a role `user`; somente o bootstrap pode definir a
role root. Moderadores e root podem criar itens do catálogo e aprovar mídias.
O envio de mídia exige autenticação e que o post associado pertença ao usuário
autenticado.

## Mídias

As mídias são armazenadas no Cloudinary, dentro da pasta `enciclolixo/media`;
as fotos de perfil ficam em `enciclolixo/profiles`. Os campos `media.public_id`
e `users.profile_photo_public_id` permitem substituir ou remover os assets
remotos. Um upload novo começa com estado `pending`; o feed inclui somente
mídias `approved`. O catálogo inclui apenas itens de moderadores com mídia
aprovada; os posts da comunidade também podem ser publicados sem mídia.
