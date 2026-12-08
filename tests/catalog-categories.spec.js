import { expect, test } from "@playwright/test";

const catalogItemId = 53;
const categories = [
  { value: "trending", label: "🔥 Trending" },
  { value: "cursed", label: "💀 Cursed" },
  { value: "classic", label: "😂 Clássicos" },
  { value: "brainrot", label: "🧠 Brainrot" },
];

async function openCatalog(page, { role, category = null }) {
  const updates = [];
  const item = {
    id: catalogItemId,
    author: 7,
    author_name: "Moderador de teste",
    content: "Item do catálogo",
    category,
    media: [],
  };

  await page.route("**/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 7,
        username: "Moderador de teste",
        email: "moderador@enciclolixo.test",
        role,
      }),
    }),
  );
  await page.route("**/catalog", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([item]),
    }),
  );
  await page.route(`**/posts/${catalogItemId}/category`, async (route) => {
    const body = route.request().postDataJSON();
    updates.push(body.category);
    item.category = body.category;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ id: catalogItemId, category: item.category }),
    });
  });

  await page.goto("/");
  return updates;
}

test("moderador pode marcar e desmarcar itens existentes do catálogo", async ({
  page,
}) => {
  const updates = await openCatalog(page, { role: "moderator" });
  const card = page.getByRole("button", { name: "Abrir item: Item do catálogo" });
  const cardBadge = card.locator(".catalog-card-category");

  await expect(card).toBeVisible();
  await expect(cardBadge).toBeHidden();
  await card.click();

  const detail = page.locator("#catalogItemModal");
  const detailBadge = detail.locator(".catalog-detail-category");
  const categorySelect = detail.getByRole("combobox", {
    name: "Categoria do item do catálogo",
  });
  await expect(categorySelect).toBeVisible();

  for (const category of categories) {
    await categorySelect.selectOption(category.value);
    await expect(detailBadge).toHaveText(category.label);
    await expect(cardBadge).toHaveText(category.label);
  }

  await categorySelect.selectOption("");
  await expect(detailBadge).toBeHidden();
  await expect(cardBadge).toBeHidden();
  expect(updates).toEqual([
    "trending",
    "cursed",
    "classic",
    "brainrot",
    null,
  ]);
});

test("usuário comum vê tags existentes no catálogo sem poder alterá-las", async ({
  page,
}) => {
  await openCatalog(page, { role: "user", category: "classic" });
  const card = page.getByRole("button", { name: "Abrir item: Item do catálogo" });

  await expect(card.locator(".catalog-card-category")).toHaveText(
    "😂 Clássicos",
  );
  await card.click();
  await expect(
    page.getByRole("combobox", {
      name: "Categoria do item do catálogo",
    }),
  ).toHaveCount(0);
  await expect(
    page.locator("#catalogItemModal .catalog-detail-category"),
  ).toHaveText("😂 Clássicos");
});
