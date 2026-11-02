# Arquitetura do projeto

O projeto é dividido em duas partes principais:

- `public/`: parte que o usuário vê no navegador;
- `server/`: parte que recebe as requisições e conversa com o banco.

## Front-end

As páginas HTML ficam em `public/html`.

Os estilos ficam em `public/CSS`.

Os scripts do navegador ficam em `public/javascript`.

As imagens, fotos e vídeos ficam nas pastas de arquivos de mídia dentro de
`public`.

## Back-end

O servidor começa em `server/src/server.js`.

As configurações da aplicação ficam em
`server/src/application.js`.

As rotas ficam em `server/src/routes`.

Os middlewares ficam em `server/middleware`.

A conexão com o banco fica em `server/src/config/db.js`.

## Como uma ação funciona

1. O usuário faz uma ação na página.
2. O JavaScript do navegador envia uma requisição.
3. O Express recebe essa requisição em uma rota.
4. A rota valida os dados e usa o banco quando necessário.
5. O servidor envia uma resposta.
6. A página mostra o resultado para o usuário.
