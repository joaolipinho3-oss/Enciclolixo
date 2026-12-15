import { expect, test } from "@playwright/test";

test("root pode promover um usuário a moderador", async ({ page }) => {
  let updatedRole;

  await page.route("**/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 1,
        username: "Root",
        email: "root@enciclolixo.test",
        role: "root",
      }),
    }),
  );
  await page.route("**/usuarios/admin**", async (route) => {
    if (route.request().method() === "PUT") {
      updatedRole = route.request().postDataJSON().role;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: 2,
          username: "Maria Teste",
          role: updatedRole,
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: 1,
          username: "Root",
          email: "root@enciclolixo.test",
          role: "root",
        },
        {
          id: 2,
          username: "Maria Teste",
          email: "maria@enciclolixo.test",
          role: "user",
        },
      ]),
    });
  });

  await page.goto("/settings.html");

  const management = page.getByRole("region", {
    name: "Gerenciar papéis de usuários",
  });
  await expect(management).toBeVisible();
  await expect(
    management.getByRole("combobox", { name: "Papel de Root" }),
  ).toBeDisabled();

  const userRow = page.locator("#role-users-list tr").filter({
    hasText: "Maria Teste",
  });
  await userRow
    .getByRole("combobox", { name: "Papel de Maria Teste" })
    .selectOption("moderator");
  await userRow.getByRole("button", { name: "Salvar" }).click();

  await expect.poll(() => updatedRole).toBe("moderator");
  await expect(management).toContainText(
    "Papel de Maria Teste atualizado para moderator.",
  );
});

test("a ferramenta de gestão não aparece para usuário comum", async ({
  page,
}) => {
  await page.route("**/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 2,
        username: "Maria Teste",
        email: "maria@enciclolixo.test",
        role: "user",
      }),
    }),
  );

  await page.goto("/settings.html");

  await expect(
    page.getByRole("region", { name: "Gerenciar papéis de usuários" }),
  ).toBeHidden();
});

test("a tabela de gestão não alarga a página no celular", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/public/html/settings.html");

  await page.locator("#role-management").evaluate((section) => {
    section.hidden = false;
  });

  const management = page.getByRole("region", {
    name: "Gerenciar papéis de usuários",
  });
  await expect(management).toBeVisible();
  await expect
    .poll(() =>
      page.locator(".role-table-wrapper").evaluate(
        (wrapper) => wrapper.scrollWidth > wrapper.clientWidth,
      ),
    )
    .toBe(true);

  for (const width of [375, 738]) {
    await page.setViewportSize({ width, height: 812 });
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      )
      .toBe(true);
  }
});
