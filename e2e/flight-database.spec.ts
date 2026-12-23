import { expect, test } from '@playwright/test';

test('схема раскрывает данные выбранной таблицы в каждом уроке SQL', async ({ page }) => {
  for (const slug of ['sql-select', 'sql-distinct', 'sql-where', 'sql-join']) {
    await page.goto(`./#/subjects/professional-it/topics/${slug}`, { waitUntil: 'domcontentloaded' });
    const board = page.getByRole('region', { name: /Схема базы авиарейсов/ });
    await expect(board).toBeVisible();
    const passenger = board.getByRole('button', { name: /^Passenger/ });
    const trips = board.getByRole('button', { name: /^Trip/ });
    await passenger.focus();
    await page.keyboard.press('Enter');
    await expect(passenger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.flight-table-panel table')).toContainText('Bruce Willis');
    await expect(page.locator('.flight-table-panel table')).toContainText('31');
    await trips.click();
    await expect(passenger).toHaveAttribute('aria-expanded', 'false');
    await expect(trips).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.flight-table-panel table')).toContainText('Rostov');
    await trips.click();
    await expect(trips).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.flight-table-panel table')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});
