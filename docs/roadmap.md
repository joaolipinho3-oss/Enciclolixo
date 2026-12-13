# Roadmap

As pendências abaixo refletem o que ainda não está conectado ou completo no
código atual.

## 1. Login e segurança

- aplicar o tratamento visual padronizado a respostas `401` de todas as ações
  autenticadas, não apenas durante a restauração da sessão e alguns fluxos.

## 2. Perfil e conta

- auditar dados históricos do banco: valores antigos de nome, bio ou foto não
  podem ser confirmados apenas pela revisão do código.

## 3. Mídias e moderação

- conectar à interface a edição e a exclusão de mídias existentes, hoje
  disponíveis apenas pela API para moderadores.

## 4. Testes e documentação

- testar automaticamente que mídias enviadas por usuários comuns podem ser
  aprovadas por moderadores e que usuários comuns não podem aprovar;
- cobrir automaticamente edição e exclusão de mídias;
- ampliar os testes automatizados da interface e dos fluxos de moderação.

## 5. Implantação

- configurar a plataforma para executar a API Node.js e conectar-se ao MySQL,
  com dados persistentes e garantia de que o banco esteja disponível antes da
  inicialização da aplicação;
- criar e validar o banco e as migrações em uma instância descartável antes de
  atualizar o banco de produção;
- configurar na Vercel os segredos do MySQL, Cloudinary, JWT, presets de upload
  e cron, e executar uma única vez o bootstrap do moderador root;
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
6. Configurar a execução da API Node.js e a conexão ao MySQL na Vercel, com
   dados persistentes e inicialização ordenada.
7. Preparar e testar a criação da estrutura do banco e as migrações em um banco
   descartável.
8. Configurar secrets, presets de upload e a tarefa de limpeza; executar o
   bootstrap do moderador root.
9. Validar a implantação em um ambiente de homologação, incluindo HTTPS,
   envio de mídias e restauração de cópias de segurança.
10. Preparar uma cópia de segurança restaurável, monitoramento básico e
    procedimento de reversão.
11. Publicar somente após confirmar o procedimento de reversão.