import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { loadContent } from '../scripts/content.mjs';

const course = loadContent(fileURLToPath(new URL('..', import.meta.url)));
async function expectBadge(card: Locator, item: { isNew?: boolean; isUpdated?: boolean }) {
  await expect(card.locator('.update-badge')).toHaveCount(item.isUpdated ? 1 : 0);
  await expect(card.locator('.new-badge:not(.update-badge)')).toHaveCount(!item.isUpdated && item.isNew ? 1 : 0);
}

test('обновлённая дисциплина и материалы логической модели доступны студенту', async ({ page }) => {
  await page.goto('./#/');
  const subject = page.locator('a[href$="/subjects/professional-it"]');
  await expectBadge(subject, course.subjects.find((item: { id: string }) => item.id === 'professional-it')!);
  await expect(page.locator('footer a[href="mailto:denisunderonov2@gmail.com"]')).toBeVisible();

  await subject.click();
  const topic = page.locator('a[href$="/topics/logical-data-model"]');
  await expectBadge(topic, course.topics.find((item: { subject: string; slug: string }) => item.subject === 'professional-it' && item.slug === 'logical-data-model')!);
  const homework = page.locator('a[href$="/homework/logical-model-homework-2"]');
  await expectBadge(homework, course.assignments.find((item: { subject: string; slug: string }) => item.subject === 'professional-it' && item.slug === 'logical-model-homework-2')!);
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
