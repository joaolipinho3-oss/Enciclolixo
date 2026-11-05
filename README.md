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

O arquivo `estudosBackEnd.md` tem anotações de estudo. Ele não explica o
sistema inteiro.
