import { expect, test } from '@playwright/test';

test('рубежный контроль доступен в математике и скрыт в дисциплине без контролей', async ({ page }) => {
  await page.goto('./#/subjects/mathematics');
  const section = page.getByRole('region', { name: 'Рубежные контроли' });
  const card = section.getByRole('link', { name: /Рубежный контроль №1/ });
  await expect(card).toBeVisible();
  await expect(card.locator('img[src*="skull-and-crossbones.svg"]')).toBeVisible();
  await card.click();
  await expect(page.getByRole('heading', { name: 'Рубежный контроль №1', level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Дополнительные задания повышенной сложности' })).toBeVisible();
  await page.goto('./#/subjects/programming-algorithms');
  await expect(page.getByRole('region', { name: 'Рубежные контроли' })).toHaveCount(0);
});
