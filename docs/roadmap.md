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
- padronizar sessões expiradas com uma notificação visual compartilhada pelo
  módulo de interface.

**Ainda falta:**
- evitar preencher automaticamente as credenciais de demonstração no formulário
  de login.

## 2. Perfil e conta

**Pronto:**

- cadastrar usuário e consultar dados públicos;
- trocar o nome de usuário e a foto;
- editar a bio e excluir a própria conta;
- carregar os dados do usuário autenticado na interface;
- carregar no perfil os posts disponíveis do usuário pela API;
- exibir no perfil os posts próprios, incluindo posts sem mídia aprovada,
  utilizando a consulta `/posts/me`;
- substituir o nome fixo de demonstração da página de configurações.

**Ainda falta:**
- revisar se algum outro texto ou foto de demonstração reaparece em perfis
  carregados por bancos antigos ou dados externos.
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

- nenhum item pendente identificado nesta lista.

## 4. Mídias e moderação

**Pronto:**

- enviar imagens e vídeos ao Cloudinary e salvar seus dados no banco;
- validar o tipo de arquivo e limitar uploads a 50 MB;
- disponibilizar upload para publicações próprias de usuário autenticado;
- manter mídias novas pendentes até um moderador aprová-las;
- exibir no catálogo mídias aprovadas de moderadores e na comunidade as mídias
  aprovadas quando existirem;
- disponibilizar a fila e a ação de aprovação na interface;
- editar e excluir mídias próprias pela API.

**Ainda falta no front-end:**

- mostrar erros de publicação e upload na interface em todos os casos;
- conectar à interface a edição e a exclusão de mídias existentes.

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
4. Completar o perfil com posts não publicados e remover os dados de exemplo.
5. Ampliar a cobertura automatizada de mídia, moderação e interface.