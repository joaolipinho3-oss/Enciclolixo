# Próximas implementações

Esta lista mostra funcionalidades que ainda precisam ser terminadas.

## 1. Autenticação no servidor

- criar sessões ou tokens assinados;
- criar uma rota para consultar o usuário autenticado;
- criar logout;
- proteger as rotas que alteram dados;
- não guardar senha, hash ou token sensível no `localStorage`.

## 2. Proteger as ações do usuário

O servidor precisa confirmar quem está fazendo a ação. Isso deve ser aplicado
a:

- atualização do perfil;
- troca da foto;
- exclusão da conta;
- criação de posts;
- comentários e curtidas.

## 3. Alterar o nome de usuário

- criar a rota de alteração;
- validar o nome no servidor;
- impedir nomes repetidos;
- atualizar o nome nas páginas.

## 4. Salvar posts

- criar a tabela de posts;
- criar rotas para listar e criar posts;
- ligar cada post ao usuário que criou;
- criar edição e exclusão com verificação do autor.

## 5. Salvar comentários e curtidas

- salvar comentários no banco;
- ligar comentários aos usuários e posts;
- salvar curtidas;
- impedir curtidas repetidas;
- permitir desfazer uma curtida.

## 6. Carregar o perfil real

- buscar os dados do usuário no banco;
- mostrar nome, bio e foto atuais;
- mostrar os posts reais do usuário.

## 7. Salvar mídias

- trocar o arquivo JSON pelo banco;
- validar os arquivos recebidos;
- ligar a mídia ao usuário;
- permitir edição e exclusão pelo autor.

## 8. Melhorar mensagens e erros

- mostrar erros de login;
- informar erros de rede;
- mostrar quando uma ação está carregando;
- avisar quando a sessão expirar;
- mostrar confirmação depois das alterações.

## Ordem sugerida

1. Autenticação.
2. Proteção das rotas.
3. Alteração do nome.
4. Perfil real.
5. Posts.
6. Comentários e curtidas.
7. Mídias no banco.
8. Mensagens e erros.
