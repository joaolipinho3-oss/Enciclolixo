# Configuração do banco de produção

Este procedimento cria um banco MySQL/MariaDB vazio para a versão atual da
API. O script inclui as tabelas `users`, `posts`, `media`, `comments`,
`post_likes` e `post_media_deletion_jobs`, com chaves, índices e estados usados
pela aplicação.

> **Atenção:** execute o script somente em um banco novo e vazio. Ele não é uma
> migração e não deve ser executado sobre um banco com dados existentes. Para
> atualizar um banco existente, faça backup e aplique apenas as migrações que
> ainda faltam, conforme [`banco-de-dados.md`](banco-de-dados.md).

## 1. Criar as tabelas

O arquivo [`sql/production_database.sql`](sql/production_database.sql) cria o
banco `enciclolixo` e todo o schema da aplicação. Execute-o com uma conta
administrativa do MySQL que tenha permissão para criar bancos:

```bash
mysql -h HOST_DO_MYSQL -P 3306 -u USUARIO_ADMIN -p < docs/sql/production_database.sql
```

O parâmetro `-p` solicita a senha de forma interativa; não coloque senhas no
comando, no repositório ou no histórico do shell.

## 2. Criar uma conta exclusiva para a aplicação

Não use `root` na API. Conecte-se ao MySQL como administrador e crie um usuário
com uma senha forte, substituindo o host pelo endereço de rede da aplicação.
Use `localhost` quando a API e o MySQL estiverem na mesma máquina; evite `%`
quando puder restringir o acesso a um host ou rede privada.

```sql
CREATE USER 'enciclolixo_app'@'HOST_DA_APLICACAO'
  IDENTIFIED BY 'SUBSTITUA_POR_UMA_SENHA_FORTE';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON enciclolixo.*
  TO 'enciclolixo_app'@'HOST_DA_APLICACAO';
```

Essas permissões cobrem as operações da API. Alterações de schema devem ser
executadas separadamente por uma conta administrativa, não pela conta usada
pela aplicação.

## 3. Configurar a API

Configure as variáveis no arquivo `server/src/.env` para execução local; esse
arquivo não deve ser versionado:

```dotenv
DB_HOST=HOST_DO_MYSQL
DB_PORT=3306
DB_NAME=enciclolixo
DB_USER=enciclolixo_app
DB_PASSWORD=SENHA_DA_CONTA_DA_APLICACAO
```

Para conexões que exigem TLS, como TiDB Cloud, configure também
`DB_SSL=true`. A conexão valida o certificado do servidor e exige TLS 1.2 ou
superior.

Se a implantação criar o moderador root automaticamente, configure também
`USER_ROOT`, `USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD` no ambiente do servidor.
Defina uma senha forte para esse usuário e mantenha-a fora do código e do Git.

Em produção, configure essas variáveis na área segura de configuração da
plataforma de hospedagem ou em um gerenciador de segredos. Não versione
`server/src/.env` nem inclua credenciais no código.

## 4. Conferir a instalação

Conecte-se ao banco e confirme as tabelas e as colunas principais:

```sql
USE enciclolixo;
SHOW TABLES;
SHOW CREATE TABLE posts;
SHOW CREATE TABLE media;
```

O schema usa InnoDB e `utf8mb4`. As mídias são armazenadas no Cloudinary; o
banco guarda suas URLs e identificadores, não os arquivos. A tabela
`post_media_deletion_jobs` não possui chave estrangeira para `posts` de
propósito: os trabalhos de remoção precisam permanecer disponíveis quando um
post é excluído.

## Atualizações de banco existente

O script de instalação é destinado apenas a uma instalação nova. Em uma
instalação existente, faça backup e verifique o schema atual antes de aplicar
migrações. Em particular, versões da tabela `posts` anteriores à categorização
precisam da migração [`sql/post_categories.sql`](sql/post_categories.sql);
ela deve ser executada uma única vez. As outras migrações e seus pré-requisitos
estão descritos em [`banco-de-dados.md`](banco-de-dados.md). O deploy Vercel
também requer o índice único criado por
[`sql/media_public_id_unique.sql`](sql/media_public_id_unique.sql); confira e
resolva duplicatas de `media.public_id` antes de aplicar essa migração.
