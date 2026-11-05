# Roadmap

Estado atual do projeto: a API principal está implementada, enquanto algumas
funcionalidades ainda precisam ser conectadas às páginas do front-end.

## 1. Login e segurança

**Pronto:**

- fazer login pelo front-end e pela API;
- consultar quem está logado com `/auth/me`;
- fazer logout e remover o cookie da sessão;
- guardar o JWT em cookie HttpOnly;
- proteger as rotas importantes;
- não salvar senha nem token no `localStorage`.

**Ainda falta:**

- mostrar os erros de login na interface, em vez de apenas registrá-los no
  console;
- padronizar o tratamento visual de sessão expirada nas páginas.

## 2. Perfil

**Pronto:**

- buscar os dados públicos do usuário no banco;
- trocar o nome e impedir nomes repetidos;
- trocar a foto do perfil;
- editar a bio;
- excluir a conta;
- carregar no front-end o nome, a foto e os dados básicos do usuário
  autenticado.

**Ainda falta no front-end:**

- mostrar os posts reais do usuário;
- carregar a bio de forma consistente em todas as páginas;
- deixar o perfil mais ligado às rotas do servidor, sem conteúdo fixo.

## 3. Posts

**Pronto no backend:**

- salvar posts no banco;
- listar posts reais;
- criar posts;
- editar apenas os próprios posts;
- excluir apenas os próprios posts;
- ligar cada post ao usuário que criou.

**Pronto parcialmente no front-end:**

- criar posts pela página;
- inserir o post criado na lista atual;
- exibir comentários e curtidas nos componentes ligados à API.

**Ainda falta no front-end:**

- substituir todos os posts fixos que ainda aparecem nas páginas;
- melhorar a exibição dos posts no perfil.
- ligar as ações de editar e excluir post aos endpoints da API;
- carregar e refletir o estado inicial das curtidas quando a página abre.

## 4. Comentários e curtidas

**Pronto no backend:**

- salvar comentários;
- mostrar os comentários;
- permitir comentários apenas com login;
- salvar curtidas;
- impedir curtidas repetidas;
- retirar uma curtida;
- validar se o post existe.

**Pronto parcialmente no front-end:**

- carregar comentários pela API;
- enviar novos comentários;
- adicionar e retirar curtidas.

**Ainda falta no front-end:**

- melhorar as mensagens de erro na tela;
- conferir todos os estados de curtida quando a página abre.

## 5. Mídias

**Pronto na API:**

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

- criar testes automatizados para a API;
- testar autenticação, posts, comentários e listagem de mídias;
- testar a página inicial em `/`;
- documentar a API, o banco e os testes;
- testar manualmente upload, troca e exclusão de imagens e vídeos no
  Cloudinary.

**Ainda falta:**

- adicionar testes automáticos para upload, edição e exclusão de mídias;
- melhorar os testes do front-end.

## Ordem para continuar

1. Ligar o upload de mídias na página inicial.
2. Mostrar mídias reais na página inicial.
3. Carregar os posts reais no perfil.
4. Tirar os posts fixos das páginas e ligar edição e exclusão.
5. Sincronizar o estado inicial das curtidas e da bio.
6. Melhorar mensagens de erro e carregamento.
7. Aumentar os testes automatizados, principalmente de mídias e front-end.
