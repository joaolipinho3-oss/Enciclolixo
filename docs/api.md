# API

A API Express roda na porta `3000`. As rotas são registradas em
`server/src/application.js`. O navegador deve enviar cookies nas chamadas
autenticadas (`credentials: "include"`).

## Autenticação

```text
POST /auth/login
GET  /auth/me
POST /auth/logout
```

O login recebe JSON com `email` e `senha` (também aceita `password`). Sucesso
define o cookie HttpOnly `enciclolixo_token` e retorna os dados públicos do
usuário, inclusive `role`. `/auth/me` retorna a sessão atual; logout remove o
cookie.

## Usuários

| Método e rota | Autenticação | Descrição |
|---|---|---|
| `GET /usuarios` | Não | Lista `id`, `username`, `email` e `profile_photo`. |
| `GET /usuarios/admin?q=termo` | Root | Lista até 100 contas por nome ou email para gestão de papéis. |
| `PUT /usuarios/admin/:id/role` | Root | Define `role` como `user` ou `moderator`; root não pode ser atribuído nem alterado por esta rota. |
| `GET /usuarios/:id` | Não | Consulta os dados públicos do usuário. |
| `POST /usuarios` | Não | Cria conta comum; recebe nome, email, senha e bio opcional. |
| `PUT /usuarios/me/username` | Sim | Atualiza o nome da conta atual; recebe `username`. |
| `DELETE /usuarios/:id` | Dono da conta | Exclui a conta atual e tenta remover a foto de perfil do Cloudinary. |
| `PUT /usuarios/me/bio` | Sim | Atualiza a bio da conta autenticada (usando session cookie); recebe `bio` de até 1.000 caracteres. |
| `PUT /usuarios/me/photo` | Sim | Envia a foto da conta autenticada ao Cloudinary; multipart com campo `photo`, JPG/PNG/WebP até 5 MB. |

A API retorna a URL segura do Cloudinary e guarda o identificador do asset para
substituição e remoção. URLs locais de fotos já existentes continuam atendidas
durante a transição; ao atualizar ou excluir a conta, fotos locais antigas são
removidas quando possível.

O nome de usuário aceito em `/usuarios/me/username` tem de 3 a 24 caracteres,
usando letras, números, ponto, hífen ou sublinhado. Nomes repetidos retornam
`409`. O cadastro aceita `username` ou `usuario`, `password` ou `senha`.
Senhas são salvas com bcrypt.

## Posts

| Método e rota | Autenticação | Descrição |
|---|---|---|
| `GET /posts` | Sim | Lista posts da comunidade, com mídias aprovadas quando existirem. |
| `POST /posts` | Sim | Cria post da comunidade com `title` (1–100 caracteres) e `content` (1–300 caracteres); qualquer usuário autenticado pode publicar. |
| `PUT /posts/:id` | Dono do post | Atualiza a descrição (até 300 caracteres) e o título da comunidade (até 100); mantém `title = NULL` no catálogo. |
| `DELETE /posts/:id` | Dono do post ou moderador (posts da comunidade) | Exclui o post e agenda a remoção de suas mídias do Cloudinary. Responde `204` quando concluída ou `202` enquanto houver limpeza pendente. |
| `GET /posts/:postId/comments` | Sim | Lista comentários em ordem de criação. |
| `POST /posts/:postId/comments` | Sim | Cria comentário com `content` entre 1 e 300 caracteres. |
| `PUT /posts/:postId/like` | Sim | Cria curtida; chamadas repetidas não duplicam. |
| `DELETE /posts/:postId/like` | Sim | Remove a curtida atual. |
| `GET /catalog` | Sim | Lista itens de moderadores com mídia aprovada; título é `null`. |
| `POST /catalog` | Moderador | Cria item do catálogo apenas com `content` (descrição); `title` é salvo como `NULL`. |

Os feeds incluem autor, descrição (`content`), data de criação e mídias
aprovadas (`id`, `post_id`, `url`, `media_type`). Só posts da comunidade têm
título e aceitam comentários ou curtidas. O catálogo não exibe nem aceita
interações. A edição exige que o recurso pertença ao usuário autenticado. A
exclusão é permitida ao autor ou a um moderador para posts da comunidade;
catálogos só podem ser excluídos por seu autor moderador.

## Mídias

| Método e rota | Autenticação | Descrição |
|---|---|---|
| `GET /medias` | Não | Lista mídias aprovadas; aceita `post_id` positivo. |
| `GET /medias/pending` | Moderador | Lista mídias aguardando aprovação ou com remoção pendente para nova tentativa. |
| `POST /medias` | Dono do post | Envia mídia e associa a um post próprio; novos arquivos ficam pendentes. |
| `PUT /medias/:id/approve` | Moderador | Aprova uma mídia pendente. |
| `DELETE /medias/:id/reject` | Moderador | Rejeita e remove uma mídia do Cloudinary e do banco, mantendo o post associado; pode ser repetida para concluir uma remoção pendente. |
| `PUT /medias/:id` | Moderador e dono do post | Substitui uma mídia; o novo arquivo fica pendente. |
| `DELETE /medias/:id` | Moderador e dono do post | Remove a mídia do banco e do Cloudinary. |

O upload usa `multipart/form-data` com `media` (imagem ou vídeo) e `post_id`.
O limite é 50 MB. A API guarda URL, tipo, identificador do Cloudinary e status.
Se o Cloudinary estiver indisponível durante uma rejeição, a API responde
`503` e mantém a mídia com estado `rejected` na fila para nova tentativa. Esse
estado não publica a mídia nos feeds nem no catálogo.
Mídias nesse estado não podem ser substituídas ou removidas pela rota genérica;
use novamente `DELETE /medias/:id/reject` para concluir a limpeza.

## Erros e autorização

As respostas de erro usam JSON com a propriedade `e`. Os status mais comuns
são `400` para dados inválidos, `401` para ausência ou invalidade de sessão,
`403` para falta de permissão ou propriedade, `404` para recurso inexistente,
`409` para conflito e `500` para falhas internas. A resposta `202` indica que o
post foi excluído, mas a limpeza remota de uma ou mais mídias segue na fila e
será repetida automaticamente.

O papel é carregado do banco em cada request autenticado. Não envie um papel do
usuário no corpo para obter permissões. A conta root é criada ou atualizada na
inicialização usando `USER_ROOT`, `USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD`;
ela herda as permissões de moderador e pode gerenciar os papéis das demais
contas.
