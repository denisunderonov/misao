import { test, expect } from '@playwright/test';
test('поиск тем и фильтр дисциплины', async ({ page }) => {
  await page.goto('./#/knowledge');
  await expect(page.getByRole('heading', { name: 'База знаний', level: 1 })).toBeVisible();
  await expect(page.locator('.knowledge-page .material-card')).toHaveCount(0);
  await expect(page.getByText('Введите название темы или выберите дисциплину')).toBeVisible();
  await page.getByLabel('Поиск по названию').fill('байеса');
  await expect(page.getByRole('link', { name: /Формула Байеса/i })).toBeVisible();
  await page.getByRole('button', { name: /Дисциплина Выберите дисциплину/ }).click();
  await page.getByRole('button', { name: 'Основы программирования' }).click();
  await expect(page.getByText('Тема не найдена', { exact: true })).toBeVisible();
  await page.getByLabel('Поиск по названию').fill('функции');
  await expect(page.locator('a[href$="/topics/python-functions"]')).toBeVisible();
  await page.locator('a[href$="/topics/python-functions"]').click();
  await expect(page.getByRole('heading', { name: 'Функции', level: 1 })).toBeVisible();
});
