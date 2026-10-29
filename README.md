# Enciclolixo — Próximas implementações

Este arquivo registra somente as funcionalidades que ainda não estão
implementadas no projeto.

## 1. Substituir o `localStorage` por autenticação no servidor

O login atual salva os dados públicos do usuário no `localStorage`. Isso
mantém a interface conectada, mas não cria uma autenticação segura no backend.

Implementar:

- sessões com cookies ou tokens assinados;
- uma rota para consultar o usuário autenticado;
- logout invalidando a sessão ou o token no servidor;
- envio das credenciais de sessão nas requisições protegidas;
- proteção das rotas que alteram ou removem dados.

Não armazenar senha, hash ou token sensível no `localStorage`.

## 2. Proteger operações pelo usuário autenticado

As rotas que alteram dados ainda precisam confirmar no backend quem está
autenticado, em vez de confiar apenas no ID enviado pelo navegador.

Aplicar essa proteção a:

- atualização de dados do perfil;
- upload e substituição da foto;
- exclusão da conta;
- criação de posts;
- comentários e outras ações associadas a um usuário.

## 3. Implementar alteração do nome de usuário

A página de configurações já possui o formulário `#username-form`, mas o
formulário ainda não atualiza o banco.

Implementar:

- rota `PUT` ou `PATCH` para atualizar o nome;
- validação e normalização no backend;
- tratamento de nome duplicado;
- atualização do usuário salvo no estado do front-end;
- atualização do nome exibido no perfil e na sidebar.

## 4. Persistir posts e associá-los ao autor

Os posts criados no front-end ainda são adicionados apenas na página atual.
Eles não são persistidos de forma permanente nem associados ao usuário
autenticado.

Implementar:

- tabela ou modelo de posts no banco;
- rota `GET` para listar posts persistidos;
- rota `POST` para criar posts;
- associação de cada post ao `user_id` autenticado;
- carregamento dos posts ao abrir `posts.html`;
- rejeição de criação quando não houver autenticação;
- rotas para editar ou excluir posts, validando o autor.

## 5. Persistir comentários e curtidas

Comentários e curtidas ainda funcionam apenas na interface local.

Implementar:

- armazenamento dos comentários no banco;
- associação do comentário ao usuário e ao post;
- rotas para criar e listar comentários;
- armazenamento das curtidas;
- prevenção de curtidas duplicadas pelo mesmo usuário;
- possibilidade de desfazer uma curtida.

## 6. Carregar o perfil real do banco

O conteúdo principal de `profile.html` ainda contém informações fixas, como
nome, bio e posts de exemplo.

Implementar:

- carregamento dos dados do usuário autenticado;
- exibição do nome, bio e foto atuais;
- carregamento dos posts reais do usuário;
- atualização da interface quando os dados forem alterados.

## 7. Persistir mídias e substituir o arquivo JSON

A rota de mídias ainda usa `medias.json` como armazenamento temporário em
memória. As alterações desaparecem quando o servidor reinicia.

Implementar:

- armazenamento das mídias no banco;
- validação dos dados recebidos;
- associação da mídia ao usuário que a criou;
- rotas de edição e exclusão com verificação de autoria;
- carregamento das mídias persistidas no front-end.

## 8. Melhorar o tratamento de erros e feedback

As principais operações ainda precisam de mensagens de erro e sucesso mais
consistentes na interface.

Implementar:

- mensagens visíveis para falhas de login;
- mensagens para erro de rede;
- estados de carregamento nos botões;
- tratamento de sessão expirada;
- confirmação visual após alterações de perfil, posts e comentários.

## Ordem sugerida

1. Autenticação por sessão ou token.
2. Proteção das rotas pelo usuário autenticado.
3. Alteração do nome de usuário.
4. Carregamento real do perfil.
5. Persistência de posts.
6. Persistência de comentários e curtidas.
7. Migração das mídias para o banco.
8. Padronização dos feedbacks da interface.
