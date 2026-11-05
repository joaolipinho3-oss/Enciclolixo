# Implementar autenticação com JWT e cookies HttpOnly

Finalizar autenticação do projeto começando no backend e depois no `/server/src/routes/auth.js`

Projeto já possui:

- Criação de JWT no login;
- Armazenamento do JWT em cookie HttpOnly;
- Rota GET e Post: */auth/me* e */auth/logout* respectivamente;
- Configuração de JWT_SECRET;
- Credênciais: "include" no frontend.
---
## 1. Corrigir e revisar autenticação (backend)

 Verificar se o fluxo de login está funcionando corretamente:

    Receber email e senha.

    Buscar o usuário no banco de dados.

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