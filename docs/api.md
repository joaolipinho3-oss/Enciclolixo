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
