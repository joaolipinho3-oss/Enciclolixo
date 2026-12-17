import { test, expect } from '@playwright/test';

test('abre a pagina inicial da Enciclolixo', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/ENCICLOLIXO/);
  await expect(
    page.getByRole('heading', { name: 'ENCICLOLIXO DA INTERNET' }),
  ).toBeVisible();
});

test('exibe login em um botão mais largo na navegação', async ({ page }) => {
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        e: 'Usuário não autenticado.',
        code: 'UNAUTHENTICATED',
      }),
    });
  });

  for (const path of ['/public/html/index.html', '/public/html/posts.html']) {
    await page.goto(path);

    const loginButton = page.locator('#loginButton');
    const otherNavButton = page.locator('nav.navegation a.navegation').first();

    await expect(loginButton.locator('span')).toHaveText('login');
    const loginWidth = await loginButton.evaluate(
      (button) => button.getBoundingClientRect().width,
    );
    const otherButtonWidth = await otherNavButton.evaluate(
      (button) => button.getBoundingClientRect().width,
    );
    expect(loginWidth).toBeGreaterThan(otherButtonWidth);
  }
});

test('não mostra sessão expirada para visitantes sem login', async ({ page }) => {
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        e: 'Usuário não autenticado.',
        code: 'UNAUTHENTICATED',
      }),
    });
  });

  await page.goto('/public/html/forms.html');

  await expect(page.locator('#registerForm')).toBeVisible();
  await expect(page.locator('#message-container')).toHaveCount(0);
});

test('mostra sessão expirada quando o cookie de autenticação é inválido', async ({
  page,
}) => {
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({
        e: 'Sessão inválida ou expirada.',
        code: 'INVALID_SESSION',
      }),
    });
  });

  await page.goto('/public/html/forms.html');

  await expect(page.locator('#message-container')).toContainText(
    'Sua sessão expirou. Faça login novamente.',
  );
});

test('esconde as opções de cadastro enquanto há uma sessão autenticada', async ({
  page,
}) => {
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

  await page.goto('/public/html/index.html');

  await expect(page.locator('body')).toHaveClass(/is-authenticated/);
  await expect(page.locator('a[href$="forms.html"]')).toBeHidden();

  await page.goto('/public/html/forms.html');

  await expect(page.locator('body')).toHaveClass(/is-authenticated/);
  await expect(page.locator('#sendProfileEmailForm')).toBeHidden();
});

test('exibe skeletons enquanto o catálogo está carregando', async ({ page }) => {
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

  let releaseCatalog;
  const catalogResponse = new Promise((resolve) => {
    releaseCatalog = resolve;
  });
  await page.route('**/catalog', async (route) => {
    await catalogResponse;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 7,
          content: 'Catalog item',
          media: [],
        },
      ]),
    });
  });

  await page.goto('/public/html/index.html');
  await expect(page.locator('#catalogList .loading-skeleton-catalog')).toHaveCount(
    4,
  );
  releaseCatalog();
  await expect(page.locator('#catalogList .catalog-card')).toHaveCount(1);
  await expect(page.locator('#catalogList')).toHaveAttribute(
    'aria-busy',
    'false',
  );
});

test('edita a foto de perfil e salva a nova imagem no sistema', async ({ page }) => {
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

  await page.route('**/usuarios/me/photo/upload-signature', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        upload_url: 'https://api.cloudinary.com/v1_1/test-cloud/image/upload',
        api_key: 'test-key',
        signature: 'test-signature',
        upload_token: 'test-upload-token',
        public_id: 'enciclolixo/profiles/test-user',
        upload_preset: 'test-preset',
        timestamp: 123,
        resource_type: 'image',
        overwrite: true,
      }),
    });
  });

  await page.route(
    'https://api.cloudinary.com/v1_1/test-cloud/image/upload',
    async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          public_id: 'enciclolixo/profiles/test-user',
          resource_type: 'image',
        }),
      });
    },
  );

  await page.route('**/usuarios/me/photo', async (route) => {
    expect(route.request().method()).toBe('PUT');
    expect(route.request().postDataJSON()).toEqual({
      upload_token: 'test-upload-token',
    });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        profile_photo:
          'https://res.cloudinary.com/test-cloud/image/upload/profile.jpg',
      }),
    });
  });

  await page.goto('/profile.html');

  const editPhoto = page.getByRole('button', { name: 'Editar foto' });
  await expect(editPhoto).toBeVisible();
  await editPhoto.click();

  await page.locator('#profilePhotoInput').setInputFiles({
    name: 'avatar.png',
    mimeType: 'image/png',
    buffer: Buffer.from('fake image'),
  });
  await expect(page.locator('.profilePhoto')).toHaveAttribute('src', /^blob:/);
  await page.getByRole('button', { name: 'Confirmar foto' }).click();

  await expect(page.locator('.profilePhoto')).toHaveAttribute(
    'src',
    'https://res.cloudinary.com/test-cloud/image/upload/profile.jpg',
  );
  await expect(page.locator('#profilePhotoEditor')).toBeHidden();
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

      await new Promise((resolve) => setTimeout(resolve, 300));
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
  const titleField = modal.getByLabel('Título:');
  const contentField = modal.getByLabel('Descrição:');
  await titleField.pressSequentially('T'.repeat(101));
  await expect(titleField).toHaveValue('T'.repeat(100));
  await contentField.pressSequentially('D'.repeat(301));
  await expect(contentField).toHaveValue('D'.repeat(300));
  await titleField.fill('Meu primeiro teste');
  await contentField.fill('Esta postagem foi criada pelo Playwright.');

  await modal.getByRole('button', { name: 'Publicar' }).click();

  const publishButton = modal.getByRole('button', {
    name: 'Publicando post...',
  });
  await expect(publishButton).toBeDisabled();
  await expect(publishButton).toHaveAttribute('aria-busy', 'true');

  await expect(page.getByRole('heading', { name: 'Meu primeiro teste' })).toBeVisible();
  await expect(page.getByText('Esta postagem foi criada pelo Playwright.')).toBeVisible();
  await expect(modal).not.toBeVisible();
});