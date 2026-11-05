# API

As rotas do servidor ficam em `server/src/routes`.

## Métodos HTTP

- `GET`: buscar dados;
- `POST`: criar dados;
- `PUT` ou `PATCH`: atualizar dados;
- `DELETE`: remover dados.

## Como documentar uma rota

Quando uma nova rota for criada, registre:

- método e caminho;
- para que ela serve;
- dados que devem ser enviados;
- resposta de sucesso;
- possíveis erros;
- se precisa de usuário autenticado.

Exemplo:

```text
POST /exemplo

Função: cria um novo item.
Entrada: nome do item.
Sucesso: retorna o item criado.
Erros: dados incompletos ou usuário não autenticado.
```

As rotas devem validar os dados recebidos antes de alterar o banco.

## Alteração de nome de usuário

```text
PUT /usuarios/me/username

Função: altera o nome do usuário autenticado.
Entrada: JSON com `username`.
Sucesso: retorna o novo `username`.
Erros: nome inválido, nome já utilizado, usuário não autenticado ou falha no banco.
Autenticação: obrigatória; o usuário é identificado pelo cookie de sessão.
```

O nome deve ter de 3 a 24 caracteres e conter apenas letras, números, ponto,
hífen ou sublinhado. A rota verifica a existência de outro usuário com o mesmo
nome e também trata uma restrição de unicidade do banco, caso ela exista.
