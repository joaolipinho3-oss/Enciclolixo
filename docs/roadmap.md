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

## 6. Docker e implantação

**Pronto:**

- adicionar um `Dockerfile` para construir uma imagem de produção baseada no
  Node.js 22, instalar apenas as dependências de produção e iniciar
  `server/src/server.js`;
- configurar `.dockerignore` para excluir do contexto de construção as
  dependências locais, os arquivos `.env`, os relatórios de teste, os logs, as
  cópias de segurança e a chave de implantação;
- configurar `.gitignore` para excluir arquivos de ambiente, dependências,
  artefatos de teste e arquivos locais de cópia de segurança e implantação.

**Ainda falta:**

- construir a imagem e testar localmente a inicialização da aplicação e a
  conexão com o banco de dados;
- definir `compose.yaml` ou a configuração equivalente da plataforma para
  executar a aplicação e o MySQL, com dados persistentes e garantia de que o
  banco esteja disponível antes da inicialização da aplicação;
- definir a estrutura completa para criar um banco novo e um procedimento
  seguro de migração para bancos existentes; os arquivos atuais em `docs/sql/`
  contêm migrações e não devem ser executados indiscriminadamente na
  inicialização;
- configurar os segredos de produção fora da imagem e do Git, incluindo as
  credenciais do MySQL e do Cloudinary, o segredo do JWT e os dados da conta
  inicial de moderador;
- publicar em um ambiente de homologação e validar HTTPS, cookies seguros,
  login, posts, catálogo, envio de mídias e persistência do banco usando contas
  e dados de teste;
- preparar uma cópia de segurança restaurável, monitoramento básico e um
  procedimento de reversão antes da publicação para usuários.

## Ordem para continuar

1. Conectar edição e exclusão de mídias existentes à interface de moderação.
2. Padronizar o tratamento de sessão expirada em todas as ações autenticadas.
3. Auditar nomes, bios e fotos históricos no banco de dados.
4. Completar testes de aprovação, edição e exclusão de mídias para moderadores.
5. Ampliar os testes automatizados da interface e dos fluxos de moderação.
6. Construir e testar localmente a imagem Docker.
7. Configurar a execução da aplicação e do MySQL com dados persistentes e
   inicialização ordenada.
8. Preparar e testar a criação da estrutura do banco e as migrações em um banco
   descartável.
9. Validar a implantação em um ambiente de homologação, incluindo HTTPS,
   segredos, envio de mídias e restauração de cópias de segurança.
10. Publicar somente após confirmar o procedimento de reversão.