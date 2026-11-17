# Testes automatizados do front-end

Este guia mostra como testar a interface do Enciclolixo com Playwright. Como o
projeto usa HTML, CSS e JavaScript sem framework, Playwright abre a página em um
navegador real e permite preencher formulários, clicar em botões e conferir o
que aparece na tela. **Este conteúdo foi feito por I.A(Pode conter erros).**

## 1. Entenda o que será testado

Há alguns níveis de teste:

- **Unitário:** testa uma função isolada, sem abrir a página.
- **Interface no navegador:** testa o comportamento da página em um navegador.
- **Fluxo completo:** testa a página, a API e o banco de dados juntos.

Vamos começar pelo teste da interface de cadastro. Ele abrirá a página real e
preencherá o formulário, mas vai simular a resposta da API. Assim, o teste não
precisa criar registros no banco nem depende de um email que ainda não esteja
cadastrado.

## 2. Instale o Playwright

Na raiz do projeto, instale o runner como dependência de desenvolvimento:

```bash
npm install --save-dev @playwright/test
```

Instale também o navegador Chromium usado pelo exemplo:

```bash
npx playwright install chromium
```

## 3. Crie a configuração

Na raiz do projeto, crie `playwright.config.js`:

```js
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/frontend",
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    browserName: "chromium",
  },
  webServer: {
    command: "npm start",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
```

O `webServer` inicia o servidor antes dos testes e espera a página responder.
Se já houver um servidor rodando, `reuseExistingServer` permite reutilizá-lo
fora de CI.

## 4. Crie o primeiro teste

Crie o arquivo `tests/frontend/cadastro.spec.js`:

```js
import { expect, test } from "@playwright/test";

test("envia o cadastro e mostra confirmação", async ({ page }) => {
  await page.route("**/usuarios", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        id: 123,
        username: "teste_ui",
        email: "teste-ui@example.com",
        bio: "Conta criada pelo teste de interface",
        profile_photo: null,
      }),
    });
  });

  await page.goto("/forms.html");

  await page.locator('[name="usuario"]').fill("teste_ui");
  await page.locator('[name="email"]').fill("teste-ui@example.com");
  await page.locator('[name="senha"]').fill("SenhaDeTeste123!");
  await page
    .locator('[name="bio"]')
    .fill("Conta criada pelo teste de interface");

  await page.getByRole("button", { name: "Enviar meus dados" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Usuário teste_ui criado com sucesso!",
  );
});
```

O teste usa os campos `name` existentes no formulário e intercepta o `fetch`
para `/usuarios`. O servidor responde como se o cadastro tivesse sido feito,
mas nenhum usuário é gravado no banco.

`getByRole("status")` encontra o parágrafo de mensagem com
`role="status"` e verifica o texto apresentado. Sempre que possível, prefira
seletores acessíveis como `getByRole` e `getByLabel`; use `locator` com
seletores CSS quando a página ainda não tiver rótulos associados corretamente
aos campos.

## 5. Rode e observe o teste

Na raiz do projeto:

```bash
npx playwright test
```

Para abrir a interface visual do Playwright:

```bash
npx playwright test --ui
```

Se o teste falhar, leia a mensagem de erro e confira qual etapa não aconteceu:
carregamento da página, preenchimento do campo, envio do formulário ou texto de
confirmação.

## 6. Adicione um comando para facilitar

No `package.json`, adicione o script dentro de `"scripts"`:

```json
"scripts": {
  "start": "node --watch server/src/server.js",
  "test:frontend": "playwright test"
}
```

Depois, rode os testes com:

```bash
npm run test:frontend
```

## 7. Expanda a cobertura aos poucos

Para cada funcionalidade, pense em três perguntas:

1. **O que a pessoa faz?** Exemplo: preenche e envia o cadastro.
2. **Qual resultado deve aparecer?** Exemplo: uma confirmação de sucesso.
3. **O que pode dar errado?** Exemplo: a API rejeita os dados ou fica
   indisponível.

Crie casos separados para resultados diferentes. Para respostas de erro, use
`page.route` para simular status como `400` ou `409` e confira a mensagem que a
interface apresenta. Também vale testar login, navegação e os estados de
carregamento.

O teste deste guia valida o front-end com a API simulada. Para testar a
integração real entre front-end e API, crie testes separados com um banco de
teste e dados descartáveis. Evite usar contas ou dados reais.

## Observação sobre mensagens de erro

Atualmente, a rota de cadastro da API retorna erros no campo `e`, enquanto o
JavaScript do formulário procura `resposta.error`. Um teste de falha no cadastro
pode revelar essa diferença: alinhe os campos no front-end ou na API antes de
esperar que a mensagem específica do servidor apareça.