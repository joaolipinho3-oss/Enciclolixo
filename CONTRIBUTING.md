# Como colaborar

## Antes de começar

Leia o [README.md](README.md) para entender como o projeto funciona e como
rodar o servidor.

## Criando uma alteração

1. Atualize sua cópia do projeto.
2. Crie uma branch para a alteração:

```bash
git checkout -b feature/nome-da-alteracao
```

3. Faça a alteração.
4. Teste o que foi feito.
5. Atualize a documentação se a alteração mudar alguma regra ou função do
   sistema.

## Como escrever a documentação

Não precisa explicar cada linha do código. Escreva apenas o que outra pessoa
precisa saber para usar ou continuar o projeto.

Documente:

- o que foi criado;
- como usar;
- quais dados são enviados;
- quais erros podem aparecer;
- alguma decisão importante.

Uma alteração pequena, como mudar uma cor, normalmente não precisa de
documentação. Uma nova rota, uma nova página ou uma mudança no banco precisa.

## Commit

Use uma mensagem curta e explique o que foi feito:

```bash
git add .
git commit -m "feat: adiciona alteração de perfil"
```

Depois, envie a branch:

```bash
git push -u origin feature/nome-da-alteracao
```

## Pull Request

No Pull Request, informe:

- o que foi alterado;
- como foi testado;
- se alguma documentação foi atualizada;
- se ainda existe alguma parte para fazer.

## Regra importante

Não coloque senhas, tokens ou outras informações do arquivo `.env` no Git.
