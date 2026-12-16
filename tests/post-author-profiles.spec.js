import { test, expect } from '@playwright/test';

const creatorPhoto =
  '/public/Photos/7650202b-f7be-45bf-90d5-1799910e44f5.png';

async function mockUserSession(page) {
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
}

test('shows post and comment authors only on posts.html and fits mobile', async ({
  page,
}) => {
  await mockUserSession(page);

  await page.route('**/posts', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 42,
          author_name: 'Post Creator',
          author_profile_photo: creatorPhoto,
          title: 'Test post',
          content: 'A'.repeat(160),
          created_at: '2026-12-15T12:30:00.000Z',
          like_count: 0,
          liked_by_user: 0,
          media: [],
        },
      ]),
    });
  });

  await page.route('**/posts/42/comments', async (route) => {
    await route.fulfill({
      status: route.request().method() === 'POST' ? 201 : 200,
      contentType: 'application/json',
      body: JSON.stringify(
        route.request().method() === 'POST'
          ? {
              username: 'Logged In User',
              profile_photo: creatorPhoto,
              content: 'New comment',
            }
          : [
              {
                username: 'Comment Creator',
                profile_photo: creatorPhoto,
                content: 'Existing comment',
              },
            ],
      ),
    });
  });

  await page.goto('/public/html/posts.html');

  const postAuthorPhoto = page.locator('.post-author-photo');
  await expect(postAuthorPhoto).toHaveAttribute(
    'src',
    /\/public\/Photos\/7650202b-f7be-45bf-90d5-1799910e44f5\.png$/,
  );
  await expect(page.locator('.post-author')).toHaveText('Post Creator');
  const postDate = page.locator('.post-date');
  await expect(postDate).toBeVisible();
  await expect(postDate).toHaveText(/\d{2}\/\d{2}\/\d{2,4}.*\d{2}:\d{2}/);
  await expect(postDate).toHaveAttribute(
    'datetime',
    '2026-12-15T12:30:00.000Z',
  );

  await page.getByRole('button', { name: /Comentários/ }).click();
  const commentAuthorPhoto = page.locator('.comment-author-photo');
  await expect(commentAuthorPhoto).toHaveAttribute(
    'src',
    /\/public\/Photos\/7650202b-f7be-45bf-90d5-1799910e44f5\.png$/,
  );
  await expect(page.getByRole('heading', { name: 'Comment Creator' })).toBeVisible();

  const commentModal = page.locator('#comment-section-42');
  await commentModal.locator('input[name="comment"]').fill('New comment');
  await commentModal.getByRole('button', { name: 'Publicar' }).click();
  await expect(page.getByText('New comment')).toBeVisible();
  await expect(page.locator('.comment-author-photo')).toHaveCount(2);

  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    const layoutFitsMobile = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(layoutFitsMobile).toBe(true);

    const postBounds = await page.locator('.post').evaluate((post) => {
      const { left, right } = post.getBoundingClientRect();
      return left >= 0 && right <= window.innerWidth;
    });
    expect(postBounds).toBe(true);

    const postContentFits = await page
      .locator('.post-content')
      .evaluate((content) => content.scrollWidth <= content.clientWidth);
    expect(postContentFits).toBe(true);
  }
});

test('shows skeletons while the profile feed and comments are loading', async ({
  page,
}) => {
  page.on('pageerror', (error) => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', (request) =>
    console.log('REQUEST FAILED:', request.url(), request.failure()?.errorText),
  );
  page.on('request', (request) => console.log('REQUEST:', request.url()));
  await mockUserSession(page);

  let releasePosts;
  const postsResponse = new Promise((resolve) => {
    releasePosts = resolve;
  });
  await page.route('**/posts/me', async (route) => {
    await postsResponse;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 42,
          author: 2,
          author_name: 'Post Creator',
          author_profile_photo: creatorPhoto,
          title: 'Post with loading skeleton',
          content: 'Post content',
          like_count: 0,
          liked_by_user: 0,
          media: [],
        },
      ]),
    });
  });

  let releaseComments;
  const commentsResponse = new Promise((resolve) => {
    releaseComments = resolve;
  });
  await page.route('**/posts/42/comments', async (route) => {
    await commentsResponse;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          username: 'Comment Creator',
          content: 'Loaded comment',
          profile_photo: null,
        },
      ]),
    });
  });

  await page.goto('/public/html/profile.html');
  await expect(page.locator('#postsList .loading-skeleton-post')).toHaveCount(3);
  releasePosts();
  await expect(page.locator('#postsList .post')).toHaveCount(1);
  await expect(page.locator('#postsList .post-author-photo')).toHaveAttribute(
    'src',
    /\/public\/Photos\/7650202b-f7be-45bf-90d5-1799910e44f5\.png$/,
  );

  await page.getByRole('button', { name: /Comentários/ }).click();
  const commentModal = page.locator('#comment-section-42');
  await expect(
    commentModal.locator('.loading-skeleton-comment'),
  ).toHaveCount(3);
  releaseComments();
  await expect(commentModal.locator('.comments-list .comment')).toHaveCount(1);
  await expect(commentModal.locator('.comments-list')).toHaveAttribute(
    'aria-busy',
    'false',
  );
});

test('keeps catalog cards free of post author profile UI', async ({ page }) => {
  await mockUserSession(page);
  await page.route('**/catalog', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 7,
          content: 'Catalog meme',
          author_name: 'Catalog Creator',
          author_profile_photo: creatorPhoto,
          media: [],
        },
      ]),
    });
  });

  await page.goto('/public/html/index.html');

  await expect(page.locator('.catalog-card')).toBeVisible();
  await expect(page.locator('.post-author-photo')).toHaveCount(0);
  await expect(page.locator('.comment-author-photo')).toHaveCount(0);
});
