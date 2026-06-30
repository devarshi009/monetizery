import { expect, test } from '@playwright/test';

test('creates a quote and opens the shareable quote view', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Product name').fill('Acme CRM');
  await page.getByLabel('Quote name').fill('Acme Corp - Q4 2026 proposal');
  await page.getByLabel('Customer name').fill('Acme Corp');
  await page.getByLabel('Seats').fill('15');

  const selectButton = page.getByRole('button', { name: 'Select' }).first();
  await selectButton.click();

  const saveButton = page.getByRole('button', { name: 'Save quote' });
  await saveButton.click();

  await expect(page.getByRole('status')).toContainText('Quote saved successfully.');
  await page.getByRole('link', { name: 'Open shareable quote' }).click();
  await expect(page.getByText('Shareable quote')).toBeVisible();
  await expect(page.getByText('Acme Corp - Q4 2026 proposal')).toBeVisible();
});
