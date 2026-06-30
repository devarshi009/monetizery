# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: quote-flow.spec.ts >> creates a quote and opens the shareable quote view
- Location: tests/e2e/quote-flow.spec.ts:3:5

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('status')
Expected substring: "Quote saved successfully."
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for getByRole('status')

```

```yaml
- main:
  - paragraph: Monetizely quoting studio
  - heading "Create a quote from a small catalog" [level=1]
  - paragraph: Configure your product, tier, seats, term, and optional add-ons, then save a shareable quote with visible math.
  - heading "Catalog setup" [level=2]
  - text: Product name
  - textbox "Product name": Acme CRM
  - text: Tiers Tier name
  - textbox "Tier name": Starter
  - text: Base price per seat / month
  - spinbutton "Base price per seat / month": "40"
  - text: Tier name
  - textbox "Tier name": Growth
  - text: Base price per seat / month
  - spinbutton "Base price per seat / month": "80"
  - text: Tier name
  - textbox "Tier name": Enterprise
  - text: Base price per seat / month
  - spinbutton "Base price per seat / month": "140"
  - text: Features Feature name
  - textbox "Feature name": Single Sign-On
  - text: Starter
  - combobox:
    - option "Included"
    - option "Paid add-on"
    - option "Not available" [selected]
  - text: Growth
  - combobox:
    - option "Included"
    - option "Paid add-on" [selected]
    - option "Not available"
  - combobox:
    - option "Fixed" [selected]
    - option "Per seat"
    - option "Percent of product"
  - spinbutton: "200"
  - text: Enterprise
  - combobox:
    - option "Included" [selected]
    - option "Paid add-on"
    - option "Not available"
  - text: Feature name
  - textbox "Feature name": Workflow Automation
  - text: Starter
  - combobox:
    - option "Included" [selected]
    - option "Paid add-on"
    - option "Not available"
  - text: Growth
  - combobox:
    - option "Included" [selected]
    - option "Paid add-on"
    - option "Not available"
  - text: Enterprise
  - combobox:
    - option "Included" [selected]
    - option "Paid add-on"
    - option "Not available"
  - text: Feature name
  - textbox "Feature name": API Access
  - text: Starter
  - combobox:
    - option "Included"
    - option "Paid add-on"
    - option "Not available" [selected]
  - text: Growth
  - combobox:
    - option "Included"
    - option "Paid add-on" [selected]
    - option "Not available"
  - combobox:
    - option "Fixed"
    - option "Per seat"
    - option "Percent of product" [selected]
  - spinbutton: "10"
  - text: Enterprise
  - combobox:
    - option "Included" [selected]
    - option "Paid add-on"
    - option "Not available"
  - text: Feature name
  - textbox "Feature name": Dedicated Support
  - text: Starter
  - combobox:
    - option "Included"
    - option "Paid add-on" [selected]
    - option "Not available"
  - combobox:
    - option "Fixed"
    - option "Per seat" [selected]
    - option "Percent of product"
  - spinbutton: "5"
  - text: Growth
  - combobox:
    - option "Included"
    - option "Paid add-on" [selected]
    - option "Not available"
  - combobox:
    - option "Fixed"
    - option "Per seat" [selected]
    - option "Percent of product"
  - spinbutton: "8"
  - text: Enterprise
  - combobox:
    - option "Included" [selected]
    - option "Paid add-on"
    - option "Not available"
  - heading "Quote builder" [level=2]
  - text: Quote name
  - textbox "Quote name": Acme Corp - Q4 2026 proposal
  - text: Customer name
  - textbox "Customer name": Acme Corp
  - text: Tier
  - combobox "Tier":
    - option "Starter — $40.00/seat/month"
    - option "Growth — $80.00/seat/month" [selected]
    - option "Enterprise — $140.00/seat/month"
  - text: Seats
  - spinbutton "Seats": "15"
  - text: Term length
  - combobox "Term length":
    - option "Monthly"
    - option "Annual (15% off)" [selected]
    - option "Two-year (25% off)"
  - text: Discount %
  - spinbutton "Discount %": "0"
  - heading "Available add-ons for Growth" [level=3]
  - text: Single Sign-On $200.00
  - button "Select"
  - text: Workflow Automation Available as included feature
  - button "Select"
  - text: API Access 10% of product cost
  - button "Select"
  - text: Dedicated Support $8/seat
  - button "Select"
  - heading "Quote preview" [level=2]
  - paragraph: Estimated total
  - paragraph: $816.00
  - paragraph: Growth tier • 12 seats • annual
  - text: Base product $816.00 Add-ons $0.00 Discount -$0.00 Total $816.00
  - heading "Save quote" [level=2]
  - paragraph: The quote gets a shareable URL that opens a read-only view.
  - button "Save quote"
```

# Test source

```ts
  1  | import { expect, test } from '@playwright/test';
  2  | 
  3  | test('creates a quote and opens the shareable quote view', async ({ page }) => {
  4  |   await page.goto('/');
  5  | 
  6  |   await page.getByLabel('Product name').fill('Acme CRM');
  7  |   await page.getByLabel('Quote name').fill('Acme Corp - Q4 2026 proposal');
  8  |   await page.getByLabel('Customer name').fill('Acme Corp');
  9  |   await page.getByLabel('Seats').fill('15');
  10 | 
  11 |   const selectButton = page.getByRole('button', { name: 'Select' }).first();
  12 |   await selectButton.click();
  13 | 
  14 |   const saveButton = page.getByRole('button', { name: 'Save quote' });
  15 |   await saveButton.click();
  16 | 
> 17 |   await expect(page.getByRole('status')).toContainText('Quote saved successfully.');
     |                                          ^ Error: expect(locator).toContainText(expected) failed
  18 |   await page.getByRole('link', { name: 'Open shareable quote' }).click();
  19 |   await expect(page.getByText('Shareable quote')).toBeVisible();
  20 |   await expect(page.getByText('Acme Corp - Q4 2026 proposal')).toBeVisible();
  21 | });
  22 | 
```