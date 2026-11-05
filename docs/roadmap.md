# Roadmap

Lista do que já foi feito e do que ainda falta fazer.

## 1. Login e segurança

**Pronto:**

- fazer login;
- consultar quem está logado;
- fazer logout;
- guardar o JWT em cookie HttpOnly;
- proteger as rotas importantes;
- não salvar senha nem token no `localStorage`.

**Ainda falta:**

- melhorar as mensagens quando a sessão vencer;
- mostrar melhor os erros de login no navegador.

## 2. Perfil

**Pronto no backend:**

- buscar o usuário no banco;
- trocar o nome;
- impedir nomes repetidos;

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
- validar imagens e vídeos;
- ligar cada mídia ao usuário ou post correto;
- permitir editar e excluir a própria mídia.

## 6. Mensagens

- mostrar quando o login dá errado;
- informar quando a internet ou a API falhar;
- mostrar quando algo estiver carregando;
- avisar quando a sessão vencer;
- confirmar quando uma alteração for salva.

## Ordem para fazer

1. Login e segurança.
2. Perfil.
3. Posts.
4. Comentários e curtidas.
5. Mídias.
6. Mensagens e erros.
