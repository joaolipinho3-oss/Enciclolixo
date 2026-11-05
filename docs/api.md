# API

As rotas ficam em `server/src/routes`.

## Métodos

- `GET`: buscar;
- `POST`: criar;
- `PUT` ou `PATCH`: atualizar;
- `DELETE`: remover.

## Ao criar uma rota

Explique:

- método e caminho;
- o que a rota faz;
- dados enviados;
- resposta de sucesso;
- possíveis erros;
- se precisa de login.

As rotas devem validar os dados antes de mudar o banco.

## Usuário

```text
PUT /usuarios/me/username
```

Altera o nome do usuário logado.

Envia um JSON com `username`.

O nome precisa ter de 3 a 24 caracteres e pode usar letras, números, ponto,
hífen e sublinhado. Nomes repetidos não são aceitos.

## Posts

```text
GET /posts
```

Lista os posts mais recentes. Precisa de login.

```text
POST /posts
```

Cria um post para o usuário logado. Envia `title` e `content`.

```text
PUT /posts/:id
```

Edita um post próprio. Envia `title` e `content`.

```text
DELETE /posts/:id
```

Apaga um post próprio.

## Comentários

```text
GET /posts/:postId/comments
```

Lista os comentários de um post.

```text
POST /posts/:postId/comments
```

```text
PUT /posts/:postId/like

Função: registra uma curtida. Repetir a requisição não cria duplicidade.
Autenticação: obrigatória.
```

```text
DELETE /posts/:postId/like

Função: remove a curtida do usuário autenticado.
Autenticação: obrigatória.
```
