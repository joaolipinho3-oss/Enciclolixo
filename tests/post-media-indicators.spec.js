import { test, expect } from '@playwright/test';

test('distinguishes clickable post images and videos with centered icons', async ({
  page,
}) => {
  await page.route('**/auth/me', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 2,
        username: 'Logged In User',
        email: 'logged-in@example.test',
        role: 'user',
      }),
    });
  });

  await page.route('**/posts', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 42,
          author_name: 'Post Creator',
          title: 'Post com mídia',
          content: 'Descrição do post',
          created_at: '2026-12-15T12:30:00.000Z',
          like_count: 0,
          liked_by_user: 0,
          media: [
            {
              id: 1,
              url: '/public/images/default-profile.svg',
              media_type: 'image',
            },
            {
              id: 2,
              url: '/public/images/default-profile.svg',
              media_type: 'video',
            },
          ],
        },
      ]),
    });
  });

  await page.goto('/public/html/posts.html');

  for (const [mediaType, icon, accessibleLabel] of [
    ['image', '🖼️', 'Abrir imagem do post Post com mídia em uma nova aba'],
    ['video', '▶', 'Abrir vídeo do post Post com mídia em uma nova aba'],
  ]) {
    const mediaLink = page.locator(
      `.post-media-link[data-media-type="${mediaType}"]`,
    );
    await expect(mediaLink).toHaveAttribute('aria-label', accessibleLabel);
    await expect(mediaLink.locator('.post-media-indicator')).toHaveText(icon);

    const isCentered = await mediaLink.evaluate((link) => {
      const linkBounds = link.getBoundingClientRect();
      const iconBounds = link
        .querySelector('.post-media-indicator')
        .getBoundingClientRect();
      return (
        Math.abs(
          linkBounds.left + linkBounds.width / 2 -
            (iconBounds.left + iconBounds.width / 2),
        ) < 1 &&
        Math.abs(
          linkBounds.top + linkBounds.height / 2 -
            (iconBounds.top + iconBounds.height / 2),
        ) < 1
      );
    });
    expect(isCentered).toBe(true);
  }
});
