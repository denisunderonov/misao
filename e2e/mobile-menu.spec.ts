import { expect, test } from '@playwright/test';

test('мобильное меню совпадает с шапкой и работает при смене темы', async ({ page }, info) => {
  test.skip(info.project.use.viewport!.width > 760, 'Проверка мобильного меню');
  await page.goto('./#/subjects/mathematics');
  const menu = page.locator('.header-nav');
  const header = page.locator('.site-header');
  const button = page.getByRole('button', { name: 'Открыть меню' });
  await expect(menu).toHaveAttribute('inert', '');
  await button.click();
  await expect(menu).toBeVisible();
  await expect(menu).not.toHaveAttribute('inert');
  await expect.poll(async () => menu.evaluate(el => getComputedStyle(el).opacity)).toBe('1');
  for (let i = 0; i < 2; i++) {
    const colors = await page.evaluate(() => [getComputedStyle(document.querySelector('.site-header')!).backgroundColor, getComputedStyle(document.querySelector('.header-nav')!).backgroundColor]);
    expect(colors[0]).toBe(colors[1]);
    const boxes = await Promise.all([header.boundingBox(), menu.boundingBox()]);
    expect(Math.abs(boxes[0]!.width - boxes[1]!.width)).toBeLessThan(1);
    expect(Math.abs(boxes[0]!.y + boxes[0]!.height - boxes[1]!.y)).toBeLessThan(1);
    await menu.getByRole('button').click();
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Открыть меню' })).toBeFocused();
  await expect(menu).toHaveAttribute('inert', '');
});

test('закрытое меню не анимируется при переходе между размерами', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await page.goto('./');
  for (const width of [760, 761, 600, 900, 320, 1000]) {
    await page.setViewportSize({ width, height: 800 });
    if (width <= 760) {
      await expect(page.getByRole('button', { name: 'Открыть меню' })).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('.header-nav')).toBeHidden();
      await expect(page.locator('html')).toHaveClass(/resizing-navigation/);
    } else {
      await expect(page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Дисциплины' })).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'База знаний' })).toBeVisible();
    }
  }
});
