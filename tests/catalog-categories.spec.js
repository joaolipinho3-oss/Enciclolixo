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
  const card = page.locator("#catalogList .catalog-card");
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
  const card = page.locator("#catalogList .catalog-card");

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

test("mostra o erro retornado ao tentar excluir item do catálogo", async ({
  page,
}) => {
  await openCatalog(page, { role: "moderator" });
  await page.route(`**/catalog/${catalogItemId}`, (route) =>
    route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ e: "Item do catálogo não encontrado." }),
    }),
  );

  await page.getByRole("button", { name: "Excluir item do catálogo" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Item do catálogo não encontrado.",
  );
});

async function openCategoryFilterPage(page) {
  const posts = [
    {
      id: 42,
      author: 7,
      author_name: "Usuário de teste",
      title: "Post Clássico",
      content: "Conteúdo clássico",
      category: "classic",
      like_count: 0,
      liked_by_user: 0,
      media: [],
    },
    {
      id: 43,
      author: 7,
      author_name: "Usuário de teste",
      title: "Post Brainrot",
      content: "Conteúdo brainrot",
      category: "brainrot",
      like_count: 0,
      liked_by_user: 0,
      media: [],
    },
  ];
  const requestedCategories = [];

  await page.route("**/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 7,
        username: "Usuário de teste",
        email: "teste@enciclolixo.test",
        role: "user",
      }),
    }),
  );

  await page.route(
    (url) => url.pathname === "/posts",
    async (route) => {
      const category = new URL(route.request().url()).searchParams.get("category");
      requestedCategories.push(category);

      const filteredPosts = category
        ? posts.filter((post) => post.category === category)
        : posts;

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(filteredPosts),
      });
    },
  );

  await page.route("**/catalog", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    }),
  );

  await page.route("**/medias/pending", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: "[]",
    }),
  );

  await page.goto("/posts.html");
  await expect(page.locator(".post")).toHaveCount(2);

  return requestedCategories;
}

test("filtra posts por categoria e permite voltar a todas", async ({ page }) => {
  const requestedCategories = await openCategoryFilterPage(page);
  const menu = page.locator("#menuButton");
  const filters = page.locator("#postCategoryFilters");
  await menu.click();
  await filters.locator('[data-category="brainrot"]').click();

  await expect(page.locator(".post")).toHaveCount(1);
  await expect(page.locator(".post")).toContainText("Post Brainrot");
  await expect
    .poll(() => requestedCategories.at(-1))
    .toBe("brainrot");
  await expect(
    filters.locator('[data-category="brainrot"]'),
  ).toHaveAttribute("aria-pressed", "true");

  await filters.locator('[data-category="all"]').click();

  await expect(page.locator(".post")).toHaveCount(2);
  await expect
    .poll(() => requestedCategories.at(-1))
    .toBeNull();
  await expect(
    filters.locator('[data-category="all"]'),
  ).toHaveAttribute("aria-pressed", "true");
});