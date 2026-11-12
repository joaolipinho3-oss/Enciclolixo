# Roadmap

Estado atual: a API e os principais fluxos da interface estão implementados.
As pendências abaixo refletem o que ainda não está conectado ou completo no
código atual.

## 1. Login e segurança

**Pronto:**

- fazer login e logout pela interface e pela API;
- consultar a sessão atual com `/auth/me`;
- armazenar o JWT em cookie HttpOnly;
- proteger rotas autenticadas e restringir publicação e moderação a moderadores;
- não salvar senha nem token no `localStorage`;
- mostrar sucesso e erros do login na interface.

**Ainda falta:**

- padronizar o tratamento visual de sessão expirada nas diferentes páginas;
- evitar preencher automaticamente as credenciais de demonstração no formulário
  de login.

## 2. Perfil e conta

**Pronto:**

- cadastrar usuário e consultar dados públicos;
- trocar o nome de usuário e a foto;
- editar a bio e excluir a própria conta;
- carregar os dados do usuário autenticado na interface;
- carregar no perfil os posts disponíveis do usuário pela API.

**Ainda falta:**

- substituir os textos e a foto de exemplo que ainda aparecem como conteúdo
  inicial do perfil;
- exibir no perfil os posts do usuário que ainda não estão publicados no feed,
  como posts sem mídia aprovada.

## 3. Posts, comentários e curtidas

**Pronto no backend:**

- criar, listar, editar e excluir posts;
- restringir a criação de posts a moderadores;
- salvar e listar comentários e criar e remover curtidas;
- validar conteúdo e existência dos posts.

**Pronto no front-end:**

- carregar dinamicamente o feed de posts publicados;
- criar post junto com o envio de uma mídia na Memeflix;
- carregar e enviar comentários;
- adicionar e remover curtidas.

**Ainda falta no front-end:**

- conectar edição e exclusão de posts aos endpoints existentes;
- carregar e mostrar o estado inicial das curtidas quando o feed abre;
- mostrar erros de comentários e curtidas na interface, não somente no console.

## 4. Mídias e moderação

**Pronto:**

- enviar imagens e vídeos ao Cloudinary e salvar seus dados no banco;
- validar o tipo de arquivo e limitar uploads a 50 MB;
- disponibilizar o envio pela página da Memeflix somente para moderadores;
- exigir que a mídia seja enviada junto de um post do moderador;
- manter mídias novas pendentes até um moderador aprová-las;
- exibir no feed mídias aprovadas de posts de moderadores;
- disponibilizar a fila e a ação de aprovação na interface;
- editar e excluir mídias próprias pela API.

**Ainda falta no front-end:**

- mostrar erros de publicação e upload na interface em todos os casos;
- conectar à interface a edição e a exclusão de mídias existentes.

**Ainda falta no backend:**

- corrigir o handler de `GET /medias`, que atualmente registra a rota novamente
  dentro do próprio handler e pode deixar a requisição sem resposta.

## 5. Testes e documentação

**Pronto:**

- manter testes automatizados para autenticação, posts, comentários, curtidas,
  cadastro e listagem de mídias;
- ter um teste de integração para upload de mídia com configuração de ambiente;
- documentar a API, o banco de dados e a execução dos testes.

**Ainda falta:**

- cobrir automaticamente aprovação, edição e exclusão de mídias;
- ampliar os testes automatizados da interface e dos fluxos de moderação.

## Ordem para continuar

1. Carregar o estado inicial das curtidas e exibi-lo nos cards.
2. Conectar edição e exclusão de posts e mídias à interface.
3. Melhorar a apresentação de erros e de sessão expirada.
4. Corrigir `GET /medias`.
5. Completar o perfil com posts não publicados e remover os dados de exemplo.
6. Ampliar a cobertura automatizada de mídia, moderação e interface.
