import { test, expect } from '@playwright/test';

test('keeps profile bio below the photo editor on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });

  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 2,
        username: 'CapimComCacau',
        email: 'profile@example.test',
        bio: 'Fala deleee',
        role: 'user',
      }),
    });
  });
  await page.route('**/posts/me', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
  await page.route('**/catalog', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
  await page.route('**/medias/pending', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );

  await page.goto('/public/html/profile.html');

  const fileChooserEvent = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Editar foto' }).click();
  const fileChooser = await fileChooserEvent;
  await fileChooser.setFiles({
    name: 'profile.png',
    mimeType: 'image/png',
    buffer: Buffer.from('profile image'),
  });

  await expect(page.locator('#profilePhotoEditor')).toBeVisible();
  await expect(page.locator('.bio')).toHaveText('Fala deleee');

  const layout = await page.evaluate(() => {
    const card = document.querySelector('.infoAccount').getBoundingClientRect();
    const photo = document
      .querySelector('.profile-photo-wrapper')
      .getBoundingClientRect();
    const userInfo = document.querySelector('.userInfos').getBoundingClientRect();
    const bio = document.querySelector('.bio').getBoundingClientRect();

    return {
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      cardLeft: card.left,
      cardRight: card.right,
      photoBottom: photo.bottom,
      userInfoTop: userInfo.top,
      bioLeft: bio.left,
      bioRight: bio.right,
    };
  });

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.photoBottom).toBeLessThanOrEqual(layout.userInfoTop);
  expect(layout.bioLeft).toBeGreaterThanOrEqual(layout.cardLeft);
  expect(layout.bioRight).toBeLessThanOrEqual(layout.cardRight);
});
