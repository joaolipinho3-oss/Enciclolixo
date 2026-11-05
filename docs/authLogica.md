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

    Comparar a senha enviada com o hash armazenado.

    Criar um JWT assinado.

    Enviar o token em um cookie HttpOnly.

    Retornar somente os dados públicos do usuário.

O JWT não deve ser retornado no JSON para o frontend.

Também verificar se o cookie possui as configurações adequadas:

    httpOnly: true

    sameSite configurado corretamente.

    secure: true em produção.

    Tempo de expiração definido.

    path adequado.