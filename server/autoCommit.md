# autoCommit.js

Script feito em Node.js para facilitar meus commits no Git.

Ele monitora os arquivos do projeto em tempo real e adiciona as alterações ao staging automaticamente. Mas quem decide quando fazer o commit sou eu.
## Instalação

Instale a dependência:

`npm install chokidar`

## Como usar

Execute o script passando o tipo de commit

`node autoCommit.js feat`

Exemplos:
- `feat`: nova funcionalidade.
- `fix`: correção de erro.
- `refactor`: mudanças no código sem alterar seu funcionamento.
- `docs`: alterações na documentação.
- `chore`: tarefas gerais do projeto.

## Como funciona?

1. O script começa a monitorar os arquivos.
2. Quando crio, modifico ou deleto algum arquivo, ele atualiza o staging automaticamente.
3. Quando termino uma parte do projeto, escrevo a mensagem do commit no terminal.
4. O script mostra os arquivos que serão incluídos.
5. Digito `final` para realizar o commit.

Exemplo:

```text
> implementar sistema de login

Commit preparado!

Mensagem: feat: implementar sistema de login

Arquivos envolvidos:
src/auth.js
src/server.js

Digite "final" para confirmar.
```

Para confirmar:

```text
> finalposts
```

Para cancelar:

```text
> cancelar
```

Para encerrar o script:

```text
> sair
```

## Arquivos ignorados

O script ignora algumas pastas que não precisam ser monitoradas:

- `.git`
- `node_modules`
- `.env` e arquivos semelhantes, quando configurados no Chokidar.

Também é importante configurar o `.gitignore` para evitar que arquivos de ambiente sejam adicionados ao Git.

## Observações

- O script não faz commits sozinho.
- Posso continuar programando normalmente enquanto ele monitora os arquivos.
- Só faço o commit quando termino um bloco lógico.
- Posso escrever uma mensagem diferente para cada commit.
- É importante conferir os arquivos antes de confirmar.

**A ideia é simples: programar, separar minhas alterações por partes e manter meus commits organizados.**