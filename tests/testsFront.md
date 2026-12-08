# Testes automatizados do front-end

Neste guia, vamos configurar o Playwright para testar o front-end do Enciclolixo.

Como o projeto utiliza HTML, CSS e JavaScript puro, o Playwright vai abrir a aplicação em um navegador real e simular ações de um usuário, como preencher formulários, clicar em botões e verificar mensagens na tela.

**Observação:** Este guia foi elaborado com auxílio de IA e pode conter erros.

## 1. O que vamos testar?

Existem diferentes tipos de testes:

- **Testes unitários:** verificam funções isoladamente.
- **Testes de interface:** verificam o funcionamento das páginas no navegador.
- **Testes de integração:** verificam se diferentes partes do sistema funcionam corretamente juntas.

Vamos começar pelo cadastro de usuários.

O teste vai preencher o formulário e simular uma resposta da API. Dessa forma, não precisamos cadastrar usuários reais nem alterar o banco de dados.

## 2. Instalação

Na raiz do projeto, instale o Playwright:

```bash
npm install --save-dev @playwright/test
```

Depois, instale o Chromium:

```bash
npx playwright install chromium
```

## 3. Configuração

Crie o arquivo `playwright.config.js` na raiz do projeto:

```js
import { defineConfig } from "playwright/test";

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

Essa configuração define onde os testes ficam, qual navegador será utilizado e como iniciar o servidor antes dos testes.

## 4. Criando o primeiro teste

Crie o arquivo `tests/frontend/cadastro.spec.js`:

```js
import { expect, test } from "@playwright/test";

test("realiza o cadastro com sucesso", async ({ page }) => {
  await page.route("**/usuarios", async (route) => {
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        id: 123,
        username: "teste_ui",
        email: "teste-ui@example.com",
        bio: "Conta criada pelo teste",
        profile_photo: null,
      }),
    });
  });

  await page.goto("/forms.html");

  await page.locator('[name="usuario"]').fill("teste_ui");
  await page.locator('[name="email"]').fill("teste-ui@example.com");
  await page.locator('[name="senha"]').fill("SenhaDeTeste123!");
  await page.locator('[name="bio"]').fill("Conta criada pelo teste");

  await page
    .getByRole("button", { name: "Enviar meus dados" })
    .click();

  await expect(page.getByRole("status")).toContainText(
    "Usuário teste_ui criado com sucesso!"
  );
});
```

**O que esse teste faz?**

1. Simula uma resposta de sucesso da API.
2. Abre a página de cadastro.
3. Preenche os campos do formulário.
4. Clica no botão de envio.
5. Verifica se a mensagem de sucesso aparece.

Como a resposta da API é simulada, nenhum usuário é realmente criado no banco de dados.

## 5. Executando os testes

Para executar os testes, utilize:

```bash
npx playwright test
```

Se quiser acompanhar os testes por uma interface visual:

```bash
npx playwright test --ui
```

Caso algum teste falhe, confira a mensagem de erro para identificar em qual etapa ocorreu o problema.

## 6. Criando um comando no package.json

Para facilitar a execução, adicione o seguinte comando dentro de `"scripts"` no `package.json`:

```json
"test:frontend": "playwright test"
```

Agora basta executar:

```bash
npm run test:frontend
```

## 7. Próximos testes

Depois de testar o cadastro, podemos expandir os testes para outras funcionalidades.

Alguns exemplos:

- **Login:** verificar se o usuário consegue entrar na conta.
- **Cadastro:** verificar o comportamento quando os dados são inválidos.
- **Navegação:** verificar se os links levam para as páginas corretas.
- **Formulários:** verificar se os campos obrigatórios estão funcionando.
- **Erros da API:** verificar como a interface reage quando o servidor retorna um erro.

Também podemos utilizar `page.route()` para simular respostas de erro, como `400` e `409`, sem precisar provocar esses erros na API real.

Para testar a integração completa entre o front-end e o back-end, o ideal é criar testes separados utilizando um banco de dados próprio para testes.

**Importante:** não utilize contas ou dados reais nesses testes.

## 8. Um detalhe sobre os erros do cadastro

Existe uma diferença que precisa ser corrigida na comunicação entre o front-end e a API:

- A API retorna os erros no campo `e`.
- O JavaScript do formulário procura os erros no campo `resposta.error`.

Isso pode fazer com que a mensagem de erro não apareça corretamente na interface.

Precisamos padronizar esse campo entre o front-end e o back-end.