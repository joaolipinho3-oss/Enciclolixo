# Login

O login usa JWT dentro de um cookie protegido.

## O que já existe

- login;
- cookie HttpOnly;
- `GET /auth/me`;
- `POST /auth/logout`;
- `JWT_SECRET` no `.env`;
- `credentials: "include"` no navegador.

## Como o login funciona

1. O usuário envia email e senha.
2. O servidor procura o usuário no banco.
3. O servidor compara a senha com o hash salvo.
4. O servidor cria um JWT.
5. O JWT vai para um cookie HttpOnly.
6. O servidor retorna apenas os dados públicos do usuário.

O token não deve aparecer no JSON nem no `localStorage`.

## Cookie

O cookie precisa ter:

- `httpOnly: true`;
- `sameSite` configurado;
- `secure: true` em produção;
- tempo de expiração;
- `path` correto.
