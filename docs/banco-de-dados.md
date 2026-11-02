# Banco de dados

O projeto usa MySQL. A conexão é configurada em
`server/src/config/db.js`.

Os dados de acesso devem ficar no arquivo `.env`. Esse arquivo não deve ser
enviado para o GitHub.

Antes de criar ou mudar uma tabela, verifique:

- quais dados precisam ser salvos;
- qual usuário é dono do dado;
- quais campos são obrigatórios;
- se existe alguma regra para evitar dados repetidos;
- quais rotas vão usar a tabela.

Quando o banco mudar, explique neste arquivo quais tabelas ou campos foram
alterados.
