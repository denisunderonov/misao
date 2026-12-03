import { expect, test } from '@playwright/test';

test('обновлённая дисциплина и материалы логической модели доступны студенту', async ({ page }) => {
  await page.goto('./#/');
  const subject = page.locator('a[href$="/subjects/professional-it"]');
  await expect(subject.locator('.update-badge')).toBeVisible();
  await expect(page.locator('footer a[href="mailto:denisunderonov2@gmail.com"]')).toBeVisible();

  await subject.click();
  const topic = page.locator('a[href$="/topics/logical-data-model"]');
  await expect(topic.locator('.new-badge:not(.update-badge)')).toBeVisible();
  const homework = page.locator('a[href$="/homework/logical-model-homework-2"]');
  await expect(homework.locator('.new-badge:not(.update-badge)')).toBeVisible();
  await expect(page.locator('main .new-badge')).toHaveCount(2);
  await topic.click();
  const diagram = page.getByRole('img', { name: /Схема логической модели интернет-магазина/ });
  await diagram.scrollIntoViewIfNeeded();
  await expect(diagram).toBeVisible();
  await expect.poll(() => diagram.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(page.getByRole('link', { name: 'Открыть схему крупнее' })).toBeVisible();
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(17);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);

  await page.goto('./#/subjects/professional-it/homework/logical-model-homework-2');
  await expect(page.getByRole('heading', { name: 'Домашнее задание №2. Логическая модель БД' })).toBeVisible();
  await expect(page.locator('article a[href="mailto:denisunderonov2@gmail.com"]')).toBeVisible();
});
