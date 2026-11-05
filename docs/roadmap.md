# Roadmap

Lista simples do que ainda falta fazer no projeto.

## 1. Login e segurança

- terminar o login;
- consultar quem está logado;
- fazer logout;
- proteger as rotas importantes;
- não salvar senha nem token no `localStorage`.

## 2. Perfil

- buscar o usuário no banco;
- mostrar nome, bio e foto atuais;
- mostrar os posts do usuário;
- permitir trocar o nome;
- validar e impedir nomes repetidos;
- permitir trocar a foto;
- permitir editar a bio;
- permitir excluir a conta.

## 3. Posts

- salvar posts no banco;
- mostrar os posts reais;
- criar posts;
- editar apenas os próprios posts;
- excluir apenas os próprios posts.

## 4. Comentários e curtidas

- salvar comentários;
- mostrar os comentários;
- permitir comentar apenas quando estiver logado;
- salvar curtidas;
- impedir curtidas repetidas;
- permitir retirar a curtida.

## 5. Mídias

- trocar o arquivo JSON pelo banco;
- mostrar erros de login;
- informar erros de rede;
- mostrar quando uma ação está carregando;
- avisar quando a sessão expirar;
- mostrar confirmação depois das alterações.

## Ordem sugerida

1. Autenticação.
2. Proteção das rotas.
3. Alteração do nome.
4. Perfil real.
5. Posts.
6. Comentários e curtidas.
7. Mídias no banco.
8. Mensagens e erros.
