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

## 5. Docker e implantação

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