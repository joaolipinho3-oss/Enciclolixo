import { test, expect } from '@playwright/test';

test('abre a pagina inicial da Enciclolixo', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/ENCICLOLIXO/);
  await expect(
    page.getByRole('heading', { name: 'ENCICLOLIXO DA INTERNET' }),
  ).toBeVisible();
});

test('permite abrir a edição da foto de perfil', async ({ page }) => {
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 1,
        username: 'Aluno Playwright',
        email: 'aluno@enciclolixo.test',
        role: 'user',
        bio: 'Minha bio',
        profile_photo: null,
      }),
    });
  });

  await page.route('**/posts', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    });
  });

  await page.goto('/profile.html');

  const editPhoto = page.getByRole('link', { name: 'Editar foto' });
  await expect(editPhoto).toBeVisible();
  await editPhoto.click();

  await expect(page).toHaveURL(/settings\.html#photo-title$/);
  await expect(page.getByRole('heading', { name: 'Alterar foto de perfil' })).toBeVisible();
  await expect(page.getByLabel('Selecionar imagem')).toBeVisible();
});

test('cria uma postagem na comunidade', async ({ page }) => {
  const posts = [];

  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 1,
        username: 'Aluno Playwright',
        email: 'aluno@enciclolixo.test',
        role: 'user',
      }),
    });
  });

  await page.route('**/catalog', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    });
  });

  await page.route('**/posts', async (route) => {
    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON();

      const post = {
        id: 1,
        author: 1,
        author_name: 'Aluno Playwright',
        title: body.title,
        content: body.content,
        like_count: 0,
        liked_by_user: 0,
        media: [],
      };

      posts.unshift(post);

      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify(post),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(posts),
    });
  });

  await page.goto('/posts.html');

  await page.getByRole('button', { name: 'Criar post' }).click();

  const modal = page.locator('#communityPostModal');
  await modal.getByLabel('Título:').fill('Meu primeiro teste');
  await modal
    .getByLabel('Descrição:')
    .fill('Esta postagem foi criada pelo Playwright.');

  await modal.getByRole('button', { name: 'Publicar' }).click();

  await expect(page.getByRole('heading', { name: 'Meu primeiro teste' })).toBeVisible();
  await expect(page.getByText('Esta postagem foi criada pelo Playwright.')).toBeVisible();
  await expect(modal).not.toBeVisible();
});