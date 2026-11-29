import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('SignInPage complies with WCAG 2.1 AA accessibility standards', async ({ page }) => {
  await page.goto('http://localhost:5173/signin');
  const accessibilityScanResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();

  expect(accessibilityScanResults.violations).toEqual([]);
});