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
- trocar a foto;
- editar a bio;
- excluir a conta.

**Ainda falta no front-end:**

- mostrar nome, bio e foto atuais sem dados fixos;
- mostrar os posts reais do usuário;
- deixar o perfil mais ligado às rotas do servidor.

## 3. Posts

**Pronto:**

- salvar posts no banco;
- listar posts reais;
- criar posts;
- editar apenas os próprios posts;
- excluir apenas os próprios posts;
- ligar cada post ao usuário que criou.

**Ainda falta:**

- substituir todos os posts fixos que ainda aparecem nas páginas;
- melhorar a exibição dos posts no perfil.

## 4. Comentários e curtidas

**Pronto:**

- salvar comentários;
- mostrar os comentários;
- permitir comentários apenas com login;
- salvar curtidas;
- impedir curtidas repetidas;
- retirar uma curtida;
- validar se o post existe.

**Ainda falta:**

- melhorar as mensagens de erro na tela;
- conferir todos os estados de curtida quando a página abre.

## 5. Mídias

**Pronto no backend:**

- enviar imagens para o Cloudinary;
- enviar vídeos para o Cloudinary;
- salvar a URL no banco;
- validar o tipo do arquivo;
- limitar o arquivo a 50 MB;
- ligar a mídia a um post do usuário;
- trocar a própria mídia;
- excluir a própria mídia do banco e do Cloudinary;
- guardar as mídias em `enciclolixo/media`.

**Ainda falta no front-end:**

- ligar o botão de enviar conteúdo ao endpoint `/medias`;
- mostrar as mídias salvas na página inicial;
- deixar o usuário escolher o post no formulário;
- mostrar mensagem quando o upload terminar.

## 6. Testes e documentação

**Pronto:**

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
