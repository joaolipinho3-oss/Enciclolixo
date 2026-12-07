# Roadmap

Estado atual: a API e os principais fluxos da interface estão implementados.
As pendências abaixo refletem o que ainda não está conectado ou completo no
código atual.

## 1. Login e segurança

**Pronto:**

- fazer login e logout pela interface e pela API;
- consultar a sessão atual com `/auth/me`;
- armazenar o JWT em cookie HttpOnly;
- restringir publicação do catálogo e moderação de mídia a moderadores;
- não salvar senha nem token no `localStorage`;
- mostrar sucesso e erros do login na interface;
- exibir uma notificação compartilhada quando a restauração da sessão com
  `/auth/me` detectar uma sessão expirada;
- não preencher o formulário com credenciais de demonstração.

**Ainda falta:**
- aplicar o tratamento visual padronizado a respostas `401` de todas as ações
  autenticadas, não apenas durante a restauração da sessão e alguns fluxos.

## 2. Perfil e conta

**Pronto:**

- cadastrar usuário e consultar dados públicos;
- trocar o nome de usuário e a foto;
- editar a bio e excluir a própria conta;
- carregar os dados do usuário autenticado na interface;
- carregar no perfil os posts disponíveis do usuário pela API;
- exibir no perfil os posts próprios, incluindo posts sem mídia aprovada,
  utilizando a consulta `/posts/me`;
- remover valores fixos de demonstração dos campos do perfil e das configurações.

**Ainda falta:**
- auditar dados históricos do banco: valores antigos de nome, bio ou foto não
  podem ser confirmados apenas pela revisão do código.

## 3. Comunidade e catálogo

**Pronto no backend:**

- criar posts da comunidade para usuários autenticados;
- criar itens do catálogo Memeflix somente para moderadores;
- separar tipos de publicação e manter o título do catálogo como `NULL`;
- salvar e listar comentários e criar e remover curtidas apenas na comunidade;
- validar conteúdo e existência das publicações.

**Pronto no front-end:**

- carregar posts da comunidade e itens do catálogo;
- criar posts com título, descrição e mídia opcional na comunidade;
- criar itens do catálogo apenas com descrição e mídia;
- exibir miniaturas clicáveis no catálogo;
- carregar e enviar comentários;
- adicionar e remover curtidas;
- editar e excluir posts próprios usando os endpoints existentes;
- carregar a contagem e o estado inicial das curtidas no feed e no perfil;
- mostrar erros de carregamento e envio de comentários e de curtidas na interface.

**Ainda falta no front-end:**

- nenhuma pendência identificada nesta lista.

## 4. Mídias e moderação

**Pronto:**

- enviar imagens e vídeos ao Cloudinary e salvar seus dados no banco;
- validar o tipo de arquivo e limitar uploads a 50 MB;
- disponibilizar upload para publicações próprias de usuário autenticado;
- manter mídias novas pendentes até um moderador aprová-las;
- incluir na fila de moderação as mídias pendentes enviadas por usuários
  autenticados comuns, com aprovação restrita a moderadores; envios anônimos
  não fazem parte do escopo atual;
- permitir que moderadores rejeitem uma mídia pendente, removendo o arquivo e
  mantendo o post associado;
- exibir no catálogo mídias aprovadas de moderadores e na comunidade as mídias
  aprovadas quando existirem;
- disponibilizar a fila e a ação de aprovação na interface;
- disponibilizar a ação de rejeição na fila de moderação;
- editar e excluir mídias pela API para moderadores;
- exibir erros nos fluxos conectados de publicação e upload.

**Ainda falta no front-end:**

- conectar à interface a edição e a exclusão de mídias existentes, hoje
  disponíveis apenas pela API para moderadores.

## 5. Testes e documentação

**Pronto:**

- manter testes automatizados para autenticação, posts, comentários, curtidas,
  cadastro e listagem de mídias;
- ter um teste de integração para upload de mídia com configuração de ambiente;
- documentar a API, o banco de dados e a execução dos testes.

**Ainda falta:**

- testar automaticamente que mídias enviadas por usuários comuns podem ser
  aprovadas por moderadores e que usuários comuns não podem aprovar;
- cobrir automaticamente edição e exclusão de mídias;
- ampliar os testes automatizados da interface e dos fluxos de moderação.

## Ordem para continuar

1. Conectar edição e exclusão de mídias existentes à interface de moderação.
2. Padronizar o tratamento de sessão expirada em todas as ações autenticadas.
3. Auditar nomes, bios e fotos históricos no banco de dados.
4. Completar testes de aprovação, edição e exclusão de mídias para moderadores.
5. Ampliar os testes automatizados da interface e dos fluxos de moderação.