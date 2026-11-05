# Como o projeto está organizado

O projeto tem duas partes:

- `public/`: o que aparece no navegador;
- `server/`: o que recebe requests e conversa com o banco.

## Front-end

- `public/html`: páginas;
- `public/CSS`: estilos;
- `public/javascript`: scripts;
- `public/Photos` e outras pastas: arquivos de mídia.

## Back-end

- `server/src/server.js`: inicia o servidor;
- `server/src/application.js`: configura a aplicação;
- `server/src/routes`: rotas;
- `server/middleware`: regras que rodam antes das rotas;
- `server/src/config/db.js`: conexão com o banco.

## Como uma ação acontece

1. O usuário faz algo na página.
2. O JavaScript envia um request.
3. O Express recebe o request.
4. A rota valida os dados.
5. A rota usa o banco, quando precisa.
6. O servidor responde.
7. A página mostra o resultado.
