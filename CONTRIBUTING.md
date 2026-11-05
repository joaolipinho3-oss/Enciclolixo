# Como colaborar

## Antes de começar

Leia o [README.md](README.md) e veja como ligar o projeto.

## Fazer uma alteração

1. Atualize o projeto.
2. Crie uma branch:

```bash
git checkout -b feature/nome-da-alteracao
```

3. Faça a alteração.
4. Rode os testes.
5. Atualize a documentação se algo mudou.

## Documentar

Explique somente o que outra pessoa precisa saber:

- o que foi feito;
- como usar;
- quais dados são enviados;
- quais erros podem aparecer;
- alguma decisão importante.

Mudanças pequenas, como trocar uma cor, normalmente não precisam de
documentação. Rotas, páginas e mudanças no banco precisam.

## Commit

Use uma mensagem curta:

```bash
git add .
git commit -m "feat: adiciona alteração de perfil"
```

Depois, envie a branch:

```bash
git push -u origin feature/nome-da-alteracao
```

## Pull Request

Explique:

- o que mudou;
- como você testou;
- quais documentos foram atualizados;
- o que ainda falta fazer.

## Importante

Nunca coloque senhas, tokens ou dados do `.env` no Git.
