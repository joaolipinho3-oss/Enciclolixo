# Autenticação

A sessão usa um JWT assinado pelo servidor e armazenado em um cookie
`HttpOnly`. As rotas autenticadas leem o cookie e consultam o usuário atual no
banco; não confiam em um papel ou ID fornecido pelo navegador.

## Login e sessão

1. O cliente envia email e senha para `POST /auth/login`.
2. O servidor procura o emails normalizado e compara a senha com o hash bcrypt.
3. Se as credenciais forem válidas, o servidor assina um JWT com validade de um
   dia e define o cookie `enciclolixo_token`.
4. A resposta JSON contém os dados públicos do usuário, incluindo seu papel,
   mas não contém a senha nem o token.
5. O navegador envia o cookie nas chamadas autenticadas usando
   `credentials: "include"`.

`GET /auth/me` valida o cookie, consulta o usuário atual no banco e retorna os
dados públicos da sessão. Sem cookie, responde `401` com o código
`UNAUTHENTICATED`, que indica um visitante sem login (não uma sessão expirada).
Cookies inválidos ou expirados respondem `401` com o código `INVALID_SESSION`.
`POST /auth/logout` remove o cookie.

O cookie usa `HttpOnly`, `SameSite=Lax`, `Path=/` e expiração de um dia. A opção
`Secure` é ativada quando `NODE_ENV=production`. O segredo de assinatura vem
de `JWT_SECRET`.

## Proteção de rotas e papéis

O middleware de autenticação valida a assinatura e a validade do JWT, consulta
o usuário no banco e disponibiliza os dados em `req.user`. O papel atual é
obtido do banco em cada request autenticado.

- `user`: pode criar posts da comunidade, anexar mídia aos próprios posts,
  comentar e curtir;
- `moderator`: também pode criar itens do catálogo, publicar em ambas as áreas
  e moderar mídias pendentes;
- `root`: tem as permissões de moderador e pode alterar os papéis de outras
  contas pela página de configurações. A role root é reservada à conta definida
  no bootstrap e não pode ser atribuída nem removida pela interface.

A interface mostra a publicação na comunidade para qualquer usuário logado e
o formulário do catálogo para moderadores e root. As mesmas restrições são
validadas no backend e não dependem da interface.

## Moderador root

Na inicialização, o servidor cria ou atualiza a conta root a partir de
`USER_ROOT`, `USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD`. Configure as três
variáveis no `.env` do servidor. A senha é salva com bcrypt. Se nenhuma estiver
configurada, o bootstrap não cria a conta; se apenas parte estiver definida ou
os dados forem inválidos, a inicialização falha para não ocultar uma
configuração incompleta.

O bootstrap pode ser executado novamente com os mesmos dados: atualiza a conta
correspondente e garante que ela tenha papel `root`. Se o nome ou o email
configurados pertencerem a contas diferentes, o servidor falha em vez de
promover uma conta ambígua.
