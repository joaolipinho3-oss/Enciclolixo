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

`USER_ROOT`, `USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD` são usados pelo bootstrap
do moderador root. O entrypoint da Vercel não executa esse bootstrap
automaticamente; siga a etapa específica abaixo para criá-lo uma única vez.

Em produção, configure essas variáveis na área segura de configuração da
plataforma de hospedagem ou em um gerenciador de segredos. Não versione
`server/src/.env` nem inclua credenciais no código.

## Deploy na Vercel

1. Importe este repositório no painel da Vercel e deixe **Root Directory** na
   raiz do repositório. O `index.js` exporta a aplicação Express como uma
   Function; não configure `server/src/server.js` como comando de inicialização.
   O arquivo `vercel.json` encaminha `/` para a página inicial e arquivos
   `/public/...` para os assets servidos pela CDN.
2. Crie o banco e o usuário de aplicação descritos acima em um serviço MySQL
   acessível pela Vercel. Configure `DB_HOST` com o endereço desse serviço, não
   `localhost`. Prefira um serviço ou proxy com suporte a conexões serverless.
3. Configure estas variáveis em **Project Settings → Environment Variables**,
   para Production e Preview conforme apropriado:

   ```dotenv
   DB_HOST=
   DB_PORT=3306
   DB_NAME=enciclolixo
   DB_USER=
   DB_PASSWORD=
   JWT_SECRET=
   CLOUD_NAME=
   API_KEY=
   API_SECRET=
   CLOUDINARY_MEDIA_UPLOAD_PRESET=
   CLOUDINARY_PROFILE_UPLOAD_PRESET=
   CRON_SECRET=
   ```

   Os valores devem ser adicionados diretamente no painel, nunca neste arquivo.
   `CRON_SECRET` deve ser aleatório e privado.
4. No Cloudinary, crie dois **signed upload presets** em
   **Settings → Upload → Upload presets**. Configure o preset de mídia para
   aceitar imagens e vídeos usados pelo projeto, com limite de 50 MB; configure
   o de perfil para JPG, PNG e WebP, com limite de 5 MB. Coloque os nomes em
   `CLOUDINARY_MEDIA_UPLOAD_PRESET` e `CLOUDINARY_PROFILE_UPLOAD_PRESET`.
   O navegador envia os arquivos diretamente ao Cloudinary; a API assina cada
   upload e valida o asset antes de salvar a referência no banco. O segredo da
   API do Cloudinary nunca vai ao navegador.
5. Antes do primeiro deploy, crie o moderador root uma vez, de uma máquina que
   possa acessar o banco de produção. Coloque temporariamente as variáveis de
   banco e `USER_ROOT`, `USER_ROOT_EMAIL`, `USER_ROOT_PASSWORD` em
   `server/src/.env` e execute `npm run bootstrap:moderator`. Não versione nem
   mantenha esse arquivo fora de um local seguro.
6. Faça o deploy pelo Git conectado à Vercel ou com `npx vercel`; para publicar
   em produção pelo CLI, use `npx vercel --prod`. O `vercel.json` agenda a
   limpeza da fila de mídias uma vez por dia às 03:00 UTC. No plano Hobby,
   tarefas agendadas só podem rodar uma vez por dia; planos Pro e Enterprise
   permitem execução por minuto. Use um worker externo ou um plano compatível
   se precisar repetir tentativas com maior frequência.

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
resolva duplicatas de `media.public_id` antes de aplicar essa migração:

```sql
SELECT public_id, COUNT(*) AS quantidade
FROM media
WHERE public_id IS NOT NULL
GROUP BY public_id
HAVING COUNT(*) > 1;
```
