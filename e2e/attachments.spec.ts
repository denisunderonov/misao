import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadContent } from '../scripts/content.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const course = loadContent(root);
const examples = [
  ...course.topics.filter((item: { attachments: string[] }) => item.attachments.length).slice(0, 1).map((item: { subject: string; slug: string; attachments: string[]; attachmentsFirst: boolean }) => ({ item, kind: 'topics' })),
  ...course.assignments.filter((item: { attachments: string[] }) => item.attachments.length).slice(0, 1).map((item: { subject: string; slug: string; attachments: string[]; attachmentsFirst: boolean }) => ({ item, kind: 'homework' })),
];

test('прикреплённые файлы доступны по правильному адресу GitHub Pages', async ({ page }) => {
  test.skip(!examples.length, 'Опубликованных вложений пока нет; интерфейс проверяется независимыми компонентными тестами.');
  for (const { item, kind } of examples) {
    await page.goto(`./#/subjects/${item.subject}/${kind}/${item.slug}`);
    const section = page.getByRole('region', { name: 'Прикреплённые файлы' });
    const links = section.locator('a[download]');
    await expect(links).toHaveCount(item.attachments.length);
    const first = await page.locator('article').evaluate((article) => {
      const children = [...article.children].filter((child) => !child.matches('h1, .lesson-video'));
      return children[0]?.classList.contains('attachments') ?? false;
    });
    expect(first).toBe(item.attachmentsFirst);
    for (const [index, attachment] of item.attachments.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveText(attachment.split('/').at(-1)!);
      await expect(link).toHaveAttribute('href', `/misao${attachment}`);
      const response = await page.request.get(`/misao${attachment}`);
      expect(response.ok()).toBe(true);
      const actual = await response.body();
      const expected = await readFile(path.join(root, 'public', attachment.slice(1)));
      expect(actual.equals(expected)).toBe(true);
    }
  }
});
