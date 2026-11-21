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
