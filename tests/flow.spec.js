import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/sales/space-status');
  await expect(page.getByTestId('floor-plan')).toBeVisible();
});

test('floor view renders four statuses, stripe, badge, mini bars and a complete legend', async ({ page }, testInfo) => {
  const cells = page.getByTestId('floor-plan').locator('[data-status]');
  const statuses = (await cells.evaluateAll((nodes) => nodes.map((node) => node.dataset.status))).sort();
  expect(statuses).toEqual([
    'leased', 'leased', 'leased', 'leased', 'non-leasable', 'pending', 'reserved', 'vacant'
  ].sort());

  await expect(page.getByTestId('expiring-A-1201')).toBeVisible();
  await expect(page.getByTestId('pending-A-1204')).toBeVisible();
  await expect(page.getByTestId('expiring-A-1201')).toHaveText('EXPIRING IN 30D');
  await expect(page.getByTestId('pending-A-1204')).toHaveText('PENDING START');
  await expect(page.getByTestId('mini-bar').first()).toBeVisible();

  const legend = page.getByTestId('legend');
  for (const label of ['LEASED', 'VACANT', 'RESERVED', 'NON-LEASEABLE', 'EXPIRING <= 30D', 'PENDING START']) {
    await expect(legend.getByText(label, { exact: true })).toBeVisible();
  }
  await expect(page.getByTestId('active-occupancy')).toHaveText(/^\d+\/\d+$/);
  await expect(page.getByTestId('contracted-occupancy')).toHaveText(/^\d+\/\d+$/);

  await page.screenshot({ path: testInfo.outputPath('floor-view.png'), fullPage: true });
});

test('grayscale view remains distinguishable through text and patterns', async ({ page }, testInfo) => {
  await page.addStyleTag({ content: 'html { filter: grayscale(1) !important; }' });
  const plan = page.getByTestId('floor-plan');
  await expect(plan.locator('.cell__label')).toHaveCount(8);
  for (const label of ['LEASED', 'VACANT', 'RESERVED', 'NON-LEASEABLE']) {
    await expect(plan.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByTestId('expiring-A-1201')).toBeVisible();
  await expect(page.getByTestId('pending-A-1204')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('floor-view-grayscale.png'), fullPage: true });
});

test('advisor tooltip on a unit reserved by others hides the company name', async ({ page }) => {
  await page.getByTestId('unit-A-1203').hover();
  await expect(page.getByTestId('tooltip')).toBeVisible();
  const text = await page.getByTestId('tooltip').innerText();
  expect(text).toContain('Unit A-1203');
  expect(text).toContain('Reserved by others');
  expect(text).not.toContain('Quiet Capital Partners');
});

test('quote action navigates to a URL containing the unit id', async ({ page }) => {
  const unitId = await page.getByTestId('unit-A-1205').getAttribute('data-unit-id');
  await page.getByTestId('unit-A-1205').click();
  await expect(page.getByTestId('drawer')).toBeVisible();
  await expect(page.getByTestId('quote-link')).toHaveAttribute('href', new RegExp(unitId));
  await page.getByTestId('quote-link').click();
  await expect(page).toHaveURL(new RegExp(unitId));
  await expect(page.getByTestId('preselected-unit')).toHaveText(unitId);
});

test('vacant drawer reserve action calls the reservation API', async ({ page }, testInfo) => {
  await page.getByTestId('unit-A-1205').click();
  await expect(page.getByTestId('drawer')).toBeVisible();
  await expect(page.getByTestId('workstation-list')).toBeVisible();
  await expect(page.getByTestId('lead-select')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('drawer-view.png') });

  await page.getByTestId('lead-select').selectOption('lead-03');
  await page.getByTestId('days-input').fill('21');
  const responsePromise = page.waitForResponse(
    (response) => response.url().includes('/api/reservations') && response.request().method() === 'POST'
  );
  await page.getByTestId('reserve-submit').click();
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  await expect(page.getByTestId('reserve-result')).toContainText('Reservation');
  await page.screenshot({ path: testInfo.outputPath('drawer-reserved.png') });
});
