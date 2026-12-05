# Mudança de armazenamento de photos (diskStorage --> memoryStorage)

**Data:** 5 de dezembro de 2026  
**Revisão e correções:** realizadas por um bot de assistência a código.

No momento, [usuarios.js](/server/src/routes/usuarios.js) ainda grava fotos em public/Photos. Já existe um exemplo de integração Cloudinary em [medias.js](/server/src/routes/medias.js), com upload_stream e exclusão de assets. O ideal é reaproveitar esse padrão e centralizar a configuração.

## Passo a passo recomendado
1. Preserve os dados atuais antes da migração
Faça backup do banco e da pasta local de fotos. Há URLs antigas no formato `/Photos/...` e mais recentes como `/public/Photos/...`; mapeie esses registros aos arquivos locais correspondentes. Não apague a pasta nem remova o alias estático antes de confirmar que as fotos foram migradas.

### 2. Guarde no banco o identificador do asset
Além da URL, será necessário persistir o `public_id` retornado pelo Cloudinary. Ele identifica o asset para substituição e exclusão; não tente reconstruí-lo a partir da URL.

Se a coluna ainda não existir, planeje uma migração do banco, por exemplo:

```SQL
ALTER TABLE users
ADD COLUMN profile_photo_public_id VARCHAR(255) NULL;
```

Mantenha `profile_photo` para a URL HTTPS. Inclua `profile_photo_public_id` no usuário interno carregado por [routesProtector.js](/server/middleware/routesProtector.js), mas não é necessário enviar esse identificador ao navegador.

### 3. Centralize as credenciais no servidor
Crie uma configuração reutilizável do SDK Cloudinary e use-a tanto nas rotas de mídia quanto nas de usuário. O backend já usa as variáveis `CLOUD_NAME`, `API_KEY` e `API_SECRET` (há também uma grafia alternativa no código atual). Não coloque o `API_SECRET` no JavaScript do navegador, HTML ou resposta da API; use upload assinado pelo servidor, não um preset unsigned para este fluxo.

Não li nem reproduzi valores do arquivo de ambiente. Confira que as credenciais estejam disponíveis apenas no ambiente do servidor e fora do controle de versão.

### 4. Receba a foto sem gravá-la em disco
Na rota autenticada `PUT /usuarios/me/photo`, substitua o `diskStorage` do Multer por `memoryStorage`, mantendo:

- protectRoute antes do upload;
- limite de 5 MB e apenas um arquivo;
- os tipos JPEG, PNG e WebP;
- uma validação da assinatura real do arquivo, além do MIME informado pelo navegador.

Com memória, o upload fica em `req.file.buffer`; o servidor não cria arquivo em `public/Photos`. Para imagens, configure o upload Cloudinary com `resource_type: "image"`.

### 5. Envie o buffer ao Cloudinary
O SDK oferece upload_stream, apropriado para receber um arquivo no servidor. A forma geral é:
```javaScript
function uploadProfilePhoto(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "enciclolixo/profile",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error("O Cloudinary não retornou os dados da imagem."));
          return;
        }

        resolve(result);
      },
    );

    stream.end(buffer);
  });
}
```

A resposta do Cloudinary contém, entre outros dados, secure_url e public_id. Guarde esses valores; não construa a URL manualmente.

### 6. Atualize o banco sem perder a foto antiga em caso de falha
Use o ID da sessão, req.user.id, não um ID fornecido pelo navegador. A ordem recomendada é:
```SQL
UPDATE users
SET profile_photo = ?, profile_photo_public_id = ?
WHERE id = ?;
```
1. Validar o arquivo.
2. Enviar a nova imagem ao Cloudinary.
3. Persistir secure_url e public_id na linha do usuário.
4. Só depois de confirmar a persistência, excluir o asset antigo.
5. Se o UPDATE falhar, tentar excluir o asset recém-enviado e manter a foto antiga ativa.

A atualização do banco terá este formato:
```SQL
UPDATE users
SET profile_photo = ?, profile_photo_public_id = ?
WHERE id = ?;
```

A resposta da API pode continuar retornando apenas a URL:
```JavaScript
{ "profile_photo": "https://res.cloudinary.com/..." }
```

Se a exclusão do asset antigo falhar depois que a nova foto já foi persistida, registre o erro e sinalize a limpeza pendente sem apagar a nova imagem.

### 7. Remova a foto do Cloudinary ao substituir ou excluir a conta
Use o public_id salvo no banco:
```JavaScript
await cloudinary.uploader.destroy(publicId, {
  resource_type: "image",
  invalidate: true,
});
```

Na substituição, chame isso somente depois do UPDATE bem-sucedido. Na exclusão da conta, trate a falha do Cloudinary como limpeza pendente: a conta já pode ter sido apagada do banco, então registre a falha para poder tentar novamente.

### 8. Migre os arquivos já existentes
Antes de abandonar a pasta local, execute um script de migração separado:

1. Liste usuários cuja foto ainda aponta para `/Photos/... ou /public/Photos/...`.
2. Resolva o arquivo local dentro de public/Photos, validando que o caminho não escape dessa pasta.
3. Envie o arquivo ao Cloudinary pelo backend.
4. Atualize `profile_photo e profile_photo_public_id`.
5. Registre sucessos e falhas; não remova o arquivo local de uma linha que não foi migrada.
6. Confira que nenhuma conta ainda dependa de uma foto local e faça backup antes da limpeza definitiva.
### 9. Remova o armazenamento físico após validar a migração
Quando todos os registros estiverem migrados, retire de `usuarios.js` `diskStorage`, `photosDirectory`, a criação de diretório, os imports usados apenas para manipular esses arquivos e a limpeza local de fotos. Remova também o alias `/Photos` em [application.js](/server/src/application.js) somente depois da migração.

Antes disso, verifique referências independentes à pasta: [forms.css](/public/CSS/forms.css) também contém um caminho `/Photos/...`. Se esse asset ainda for necessário, migre-o ou mantenha-o em uma pasta de arquivos estáticos separada. O placeholder em public/images pode continuar local: ele é um recurso estático da interface, não uma foto enviada por usuário.

### 10. Mantenha o navegador no mesmo fluxo
O formulário em [settings.js](/public/javascript/settings.js) deve continuar enviando `FormData` para o backend com `credentials: "include"` e sem definir manualmente `Content-Type`. Após sucesso, use `secure_url` para atualizar a prévia. [script.js](/public/javascript/script.js) e `/auth/me` podem continuar usando `profile_photo` para exibir a imagem no perfil e na barra lateral.

### 11. Teste em ambiente isolado
Além dos testes de bio já previstos, valide:

- sem sessão: resposta `401`;
- arquivo ausente, formato não aceito, conteúdo que não é realmente uma imagem e arquivo acima de 5 MB;
- erro do Cloudinary e falha do `UPDATE`: a foto antiga deve continuar válida;
- substituição bem-sucedida: o banco aponta para a URL e o `public_id` novos;
- perfil, sidebar e navegação entre páginas após recarregar;
- exclusão da conta e limpeza do asset no Cloudinary;
- migração de URLs locais antigas e limpeza somente após confirmar os resultados.
**Resumo do destino:** o navegador continua enviando a imagem à API autenticada; a API valida e envia ao Cloudinary; o banco guarda `secure_url` e `public_id`; nenhum novo upload de foto de perfil é gravado em `public/Photos`.

Referências oficiais: [Cloudinary Node.js](https://cloudinary.com/documentation/node_image_and_video_upload#the_code_upload_stream_code_method) — [`upload_stream`](https://cloudinary.com/documentation/node_image_and_video_upload#the_code_upload_stream_code_method) e [Cloudinary Upload API.](https://cloudinary.com/documentation/image_upload_api_reference)