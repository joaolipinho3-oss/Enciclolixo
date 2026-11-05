# API

As rotas ficam em `server/src/routes`.

## Métodos

- `GET`: buscar;
- `POST`: criar;
- `PUT` ou `PATCH`: atualizar;
- `DELETE`: remover.

## Login

```text
POST /auth/login
```

Envia `email` e `senha`. Se estiver certo, o servidor cria o cookie da sessão
e retorna os dados públicos do usuário.

```text
GET /auth/me
```

Mostra o usuário do cookie atual.

```text
POST /auth/logout
```

Apaga o cookie da sessão.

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
GET /usuarios
```

Lista os usuários sem mostrar senhas.

```text
GET /usuarios/:id
```

Mostra os dados públicos de um usuário.

```text
POST /usuarios
```

Cria um usuário. Envia nome, email, senha e, opcionalmente, bio.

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

Cria um comentário. O campo `content` deve ter de 1 a 300 caracteres.

## Curtidas

```text
PUT /posts/:postId/like
```

Curte um post. Repetir o request não cria outra curtida.

```text
DELETE /posts/:postId/like
```

Retira a curtida do usuário logado.

## Mídias

```text
GET /medias
```

Lista as mídias salvas no banco. Pode receber `post_id` para mostrar apenas as
mídias de um post.

```text
POST /medias
```

Envia uma imagem ou vídeo para o Cloudinary e salva o link no banco.

O request precisa ser `multipart/form-data` e enviar:

- `media`: arquivo de imagem ou vídeo;
- `post_id`: ID de um post do usuário logado.

O arquivo pode ter no máximo 50 MB.

```text
PUT /medias/:id
```

Troca o arquivo de uma mídia própria. O novo arquivo volta para `pending`.

```text
DELETE /medias/:id
```

Apaga uma mídia própria do banco e do Cloudinary.

Os arquivos ficam na pasta `enciclolixo/media` dentro do Cloudinary.
