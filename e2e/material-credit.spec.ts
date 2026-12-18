import { test, expect } from '@playwright/test';
test('автор и дата видны в карточке и на странице материала', async ({page}) => {
  await page.goto('./#/subjects/it-mathematics');
  const card = page.locator('a[href$="/topics/bayes-theorem"]');
  await expect(card.locator('time.card-credit')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(card.locator('.card-credit')).not.toContainText('Denis Andronov');
  await card.click();
  await expect(page.locator('.material-credit-author')).toHaveAttribute('href', 'https://github.com/denisunderonov');
  await expect(page.locator('.material-credit time')).toBeVisible();
});
