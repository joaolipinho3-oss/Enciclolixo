import { test, expect } from '@playwright/test';

test('abre a pagina inicial da Enciclolixo', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/ENCICLOLIXO/);
  await expect(
    page.getByRole('heading', { name: 'ENCICLOLIXO DA INTERNET' }),
  ).toBeVisible();
});