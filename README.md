# Enciclolixo

O Enciclolixo é um site para compartilhar memes, imagens e outros tipos de
mídia.

O projeto tem:

- login;
- cadastro;
- perfil;
- posts;
- comentários;
- configurações da conta.

## Tecnologias

- HTML, CSS e JavaScript;
- Node.js e Express;
- MySQL;
- bcrypt para as senhas;
- JWT e cookies para o login;
- Multer e Cloudinary para arquivos.

## Como rodar

1. Instale o Node.js.
2. Baixe o projeto.
3. Entre na pasta do projeto.
4. Instale as dependências:

```bash
npm install
```

5. Configure o arquivo `.env`.
6. Ligue o servidor:

```bash
npm start
```

Ao iniciar, o servidor cria ou atualiza a conta moderadora root usando
`USER_ROOT`, `USER_ROOT_EMAIL` e `USER_ROOT_PASSWORD` do `.env`. A senha é
armazenada com hash bcrypt. Somente moderadores autenticados podem criar posts
e enviar mídias; as mídias enviadas aguardam aprovação antes de aparecerem no feed.

## Pastas

```text
public/   páginas, estilos, scripts e arquivos
server/   servidor, rotas, banco e middlewares
docs/     documentação
```

## Documentação

- [Como colaborar](CONTRIBUTING.md)
- [Arquitetura](docs/arquitetura.md)
- [Funcionalidades](docs/funcionalidades.md)
- [API](docs/api.md)
- [Banco de dados](docs/banco-de-dados.md)
- [Mídias](docs/api.md)
- [Próximas tarefas](docs/roadmap.md)
- [Testes](server/tests/tests.md)

## Issue: Revisar o fluxo de login

Durante o teste pela interface, foram identificados estes pontos:

1. As credenciais de teste exibidas no login retornam “Email ou senha inválidos” (HTTP 401). Não foi possível confirmar se a conta existe no banco.
2. O tratamento do login chama `showMessage`, mas essa função não está definida; por isso, o resultado não aparece no formulário.
3. `interface.js` gera um erro ao carregar porque `notification` é acessada antes da inicialização.
4. O botão “Login” do perfil não abre o formulário, pois a página não contém o modal de login.
5. Os rótulos de email e senha usam atributos `for` que não correspondem aos IDs dos campos.