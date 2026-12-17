import { expect, test } from "@playwright/test";

const postId = 42;
const categories = [
  { value: "trending", label: "🔥 Trending" },
  { value: "cursed", label: "💀 Cursed" },
  { value: "classic", label: "😂 Clássicos" },
  { value: "brainrot", label: "🧠 Brainrot" },
];

async function openPostsPage(page, { role, category = null, profile = false }) {
  const updates = [];
  const post = {
    id: postId,
    author: 7,
    author_name: "Usuário de teste",
    title: "Post com categoria",
    content: "Conteúdo de teste",
    category,
    like_count: 0,
    liked_by_user: 0,
    media: [],
  };

  await page.route("**/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 7,
        username: "Usuário de teste",
        email: "teste@enciclolixo.test",
        role,
      }),
    }),
  );
  await page.route(profile ? "**/posts/me" : "**/posts", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([post]),
    }),
  );
  await page.route(`**/posts/${postId}/category`, async (route) => {
    const body = route.request().postDataJSON();
    updates.push(body.category);
    post.category = body.category;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ id: postId, category: post.category }),
    });
  });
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

  await page.goto(profile ? "/profile.html" : "/posts.html");
  return updates;
}

test("moderador pode adicionar, trocar e remover tags do post", async ({ page }) => {
  const updates = await openPostsPage(page, { role: "moderator" });
  const post = page.locator(".post");
  const badge = post.locator(".post-category");
  const categorySelect = post.getByRole("combobox", {
    name: "Categoria do post",
  });

  await expect(categorySelect).toBeVisible();
  await expect(badge).toBeHidden();
  await expect(badge).toHaveCSS("position", "absolute");
  await expect(badge).toHaveCSS("top", "14px");
  await expect(badge).toHaveCSS("right", "14px");

  for (const category of categories) {
    await categorySelect.selectOption(category.value);
    await expect(badge).toHaveText(category.label);
  }

  await categorySelect.selectOption("");
  await expect(badge).toBeHidden();
  expect(updates).toEqual([
    "trending",
    "cursed",
    "classic",
    "brainrot",
    null,
  ]);
});

test("usuário comum vê a tag, mas não pode alterá-la", async ({ page }) => {
  await openPostsPage(page, { role: "user", category: "classic" });

  await expect(page.locator(".post-category")).toHaveText("😂 Clássicos");
  await expect(
    page.getByRole("combobox", { name: "Categoria do post" }),
  ).toHaveCount(0);
});

test("tag do post também aparece no perfil do autor", async ({ page }) => {
  await openPostsPage(page, {
    role: "user",
    category: "brainrot",
    profile: true,
  });

  await expect(page.locator(".postsProfile .post-category")).toHaveText(
    "🧠 Brainrot",
  );
});

test("filtro de categoria atualiza os posts do perfil", async ({ page }) => {
  const requestedCategories = [];
  const posts = [
    {
      id: 1,
      author: 7,
      author_name: "Usuário de teste",
      title: "Post trending",
      content: "Conteúdo trending",
      category: "trending",
      media: [],
    },
    {
      id: 2,
      author: 7,
      author_name: "Usuário de teste",
      title: "Post classic",
      content: "Conteúdo classic",
      category: "classic",
      media: [],
    },
  ];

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
  await page.route("**/posts/me*", (route) => {
    const category = new URL(route.request().url()).searchParams.get("category");
    requestedCategories.push(category);
    const filteredPosts = category
      ? posts.filter((post) => post.category === category)
      : posts;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(filteredPosts),
    });
  });

  await page.goto("/profile.html");
  await expect(page.locator("#postsList .post")).toHaveCount(2);
  await page.locator("#menuButton").click();
  await page
    .locator('#postCategoryFilters [data-category="classic"]')
    .click();

  await expect(page.locator("#postsList .post")).toHaveCount(1);
  await expect(page.locator("#postsList .post-title")).toHaveText("Post classic");
  await expect(
    page.locator('#postCategoryFilters [data-category="classic"]'),
  ).toHaveAttribute("aria-pressed", "true");
  expect(requestedCategories).toEqual([null, "classic"]);
});
