# Enciclolixo

O Enciclolixo é um site para compartilhar memes, imagens e outros tipos de
mídia. O projeto tem páginas para login, perfil, posts e configurações da
conta.

## Tecnologias usadas

- HTML, CSS e JavaScript no front-end;
- Node.js e Express no servidor;
- MySQL para os dados;
- bcrypt para trabalhar com senhas;
- JWT para autenticação;
- Multer e Cloudinary para arquivos de mídia.

## Como rodar o projeto

1. Instale o Node.js.
2. Baixe o projeto.
3. Entre na pasta do projeto.
4. Instale as dependências:

```bash
npm install
```

5. Configure as variáveis do arquivo `.env`.
6. Inicie o servidor:

```bash
npm start
```

O endereço usado depende da porta configurada no servidor.

## Pastas principais

```text
public/   páginas, estilos, scripts e arquivos de mídia
server/   servidor, rotas, banco de dados e middlewares
docs/     documentação do projeto
```

## Documentação

- [Como colaborar](CONTRIBUTING.md)
- [Arquitetura](docs/arquitetura.md)
- [Funcionalidades](docs/funcionalidades.md)
- [API](docs/api.md)
- [Banco de dados](docs/banco-de-dados.md)
- [Próximas implementações](docs/roadmap.md)

O arquivo [estudosBackEnd.md](estudosBackEnd.md) contém anotações e exercícios
de estudo. Ele não é uma documentação completa do sistema.
