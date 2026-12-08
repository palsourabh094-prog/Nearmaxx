import { expect, test, type Page } from '@playwright/test';

async function role(page: Page, name: string) {
  await page.getByText('Demo mode', { exact: true }).click();
  await page.getByRole('button', { name: `Explore as ${name}` }).click();
}
async function requestBooking(page: Page, commission = 10) {
  await page.goto('/booking/pro-1?service=pro-1-s3');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page
    .getByRole('button', { name: /^\d{1,2}:\d{2} [AP]M$/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByLabel('Service address', { exact: true })).toHaveValue(
    /Demo Residency/,
  );
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(
    page.getByText(`₹${10 * commission} (${commission}%)`),
  ).toBeVisible();
  await expect(
    page.getByText(`₹${1000 - 10 * commission}`, { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Confirm booking' }).click();
  await expect(
    page.getByRole('heading', { name: 'Booking requested.' }),
  ).toBeVisible();
  return new URL(page.url()).searchParams.get('id')!;
}
async function value(page: Page, label: string) {
  const text = await page
    .locator('.stat')
    .filter({ hasText: label })
    .locator('strong')
    .innerText();
  return Number(text.replace(/[^0-9.]/g, ''));
}

test('customer-to-provider-to-admin demo and completed-only financials', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/admin/dashboard');
  const originalGross = await value(page, 'Gross merchandise value');
  const originalFee = await value(page, 'Platform fee revenue');
  const originalNet = await value(page, 'Provider net earnings');
  await page.goto('/professional/earnings');
  const proNet = await value(page, 'Net provider earnings');
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Good help. Close to home.' }),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Search services' })
    .fill('Electrician near me');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(
    page.getByText('4 professionals', { exact: true }),
  ).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Distance', exact: true })
    .selectOption('2');
  await expect(
    page.getByText('3 professionals', { exact: true }),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'Compare Arjun Mehta' }).check();
  await page.getByRole('checkbox', { name: 'Compare Neha Kulkarni' }).check();
  await page.getByRole('link', { name: 'Compare now' }).click();
  await expect(page.getByRole('table')).toContainText('Arjun Mehta');
  await expect(page.getByRole('table')).toContainText('Neha Kulkarni');
  await page.getByRole('link', { name: 'Arjun Mehta', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Arjun Mehta' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Availability calendar' }),
  ).toBeVisible();
  const service = page
    .getByText('Home wiring diagnosis', { exact: true })
    .locator('xpath=ancestor::article');
  await service.getByRole('link', { name: 'Select' }).click();
  await expect(
    page.getByRole('radio', { name: /Home wiring diagnosis/ }),
  ).toBeChecked();
  const id = await requestBooking(page);
  await page.reload();
  await expect(page.getByText(id, { exact: true })).toBeVisible();
  await role(page, 'Admin');
  expect(await value(page, 'Gross merchandise value')).toBe(originalGross);
  expect(await value(page, 'Platform fee revenue')).toBe(originalFee);
  await role(page, 'Professional');
  await expect(
    page.getByRole('heading', { name: 'Hello, Arjun.' }),
  ).toBeVisible();
  await page
    .getByRole('row')
    .filter({ hasText: id })
    .getByRole('link', { name: 'View booking' })
    .click();
  await page.getByRole('button', { name: 'Accept request' }).click();
  await page.getByRole('button', { name: 'Start service' }).click();
  await page.getByRole('button', { name: 'Mark completed' }).click();
  await expect(
    page.getByText('Included in demo marketplace totals.'),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Earnings', exact: true }).click();
  expect(await value(page, 'Net provider earnings')).toBeCloseTo(proNet + 900);
  await role(page, 'Customer');
  await page.getByRole('link', { name: 'Bookings', exact: true }).click();
  await page
    .getByRole('row')
    .filter({ hasText: id })
    .getByRole('link', { name: 'View booking' })
    .click();
  await page.getByRole('button', { name: '5 stars' }).click();
  await page
    .getByLabel('Tell us about the appointment')
    .fill('Clear communication and an excellent service visit.');
  await page.getByRole('button', { name: 'Submit review' }).click();
  await expect(
    page.getByRole('heading', { name: 'Your review' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText('Clear communication and an excellent service visit.'),
  ).toBeVisible();
  await page.goto('/professionals/pro-1#reviews');
  await expect(
    page.getByText('Clear communication and an excellent service visit.'),
  ).toBeVisible();
  await role(page, 'Admin');
  expect(await value(page, 'Gross merchandise value')).toBeCloseTo(
    originalGross + 1000,
  );
  expect(await value(page, 'Platform fee revenue')).toBeCloseTo(
    originalFee + 100,
  );
  expect(await value(page, 'Provider net earnings')).toBeCloseTo(
    originalNet + 900,
  );
  expect(errors).toEqual([]);
});

test('reschedule, conflict protection, cancellation and reset', async ({
  page,
}) => {
  const id = await requestBooking(page);
  await page.goto('/booking/pro-1?service=pro-1-s3');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(
    page.getByRole('button', { name: '9:00 AM', exact: true }),
  ).toHaveCount(0);
  await page.goto(`/customer/bookings/${id}`);
  await expect(
    page.getByRole('heading', { name: 'Rate your service' }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Reschedule' }).click();
  const dialog = page.getByRole('dialog');
  await dialog
    .getByRole('button', { name: /^\d{1,2}:\d{2} [AP]M$/ })
    .last()
    .click();
  await dialog.getByRole('button', { name: 'Confirm new time' }).click();
  await expect(
    page.getByText('Appointment rescheduled', { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Cancel booking' }).click();
  await page.getByRole('button', { name: 'Confirm cancellation' }).click();
  await expect(
    page.locator('.work-heading').getByText('Cancelled'),
  ).toBeVisible();
  await page.getByText('Demo mode', { exact: true }).click();
  await page.getByRole('button', { name: 'Reset demo', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Reset demo', exact: true })
    .click();
  await expect(page).toHaveURL('/');
  await page.goto(`/customer/bookings/${id}`);
  await expect(
    page.getByRole('heading', { name: 'Booking unavailable' }),
  ).toBeVisible();
});

test('messages, notifications and admin complaint triage persist', async ({
  page,
}) => {
  await page.goto('/professionals/pro-1');
  await page.getByRole('link', { name: 'Message', exact: true }).click();
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Can you check an intermittent dimmer switch?');
  await page.getByRole('button', { name: 'Send' }).click();
  await role(page, 'Professional');
  await page.getByRole('link', { name: 'Notifications', exact: true }).click();
  await page.getByRole('link', { name: /New message from Ananya Rao/ }).click();
  await expect(
    page
      .getByText('Can you check an intermittent dimmer switch?', {
        exact: true,
      })
      .last(),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Message', exact: true })
    .fill('Yes, we can include it in the diagnosis.');
  await page.getByRole('button', { name: 'Send' }).click();
  await page.goto('/customer/messages?pro=pro-1');
  await expect(
    page
      .getByText('Yes, we can include it in the diagnosis.', { exact: true })
      .last(),
  ).toBeVisible();
  await page.goto('/professionals/pro-1');
  await page.getByRole('button', { name: 'Report professional' }).click();
  await page
    .getByLabel('Describe what happened')
    .fill('Please review this fictional marketplace complaint.');
  await page.getByRole('button', { name: 'Submit report' }).click();
  await role(page, 'Admin');
  await page.getByRole('link', { name: 'Trust & disputes' }).click();
  const report = page
    .locator('article')
    .filter({ hasText: 'Please review this fictional marketplace complaint.' });
  await report.getByRole('combobox').selectOption('Resolved');
  await page.reload();
  await expect(report.getByRole('combobox')).toHaveValue('Resolved');
});

test('professional onboarding, verification and services', async ({ page }) => {
  await page.goto('/professional/onboarding');
  await page.getByRole('button', { name: 'Use sample details' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page
    .getByRole('checkbox', { name: 'Simulate a successful phone check' })
    .check();
  await page.getByRole('button', { name: 'Preview profile' }).click();
  await expect(
    page.getByRole('heading', { name: 'Sonia Prasad' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Publish demo profile' }).click();
  await expect(
    page.getByRole('heading', { name: 'Hello, Sonia.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Services', exact: true }).click();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByLabel('Price (₹)').fill('750');
  await page.getByRole('button', { name: 'Save service' }).click();
  await expect(page.getByText(/₹750/)).toBeVisible();
  await role(page, 'Admin');
  await page.getByRole('link', { name: 'Verification', exact: true }).click();
  const row = page.getByRole('row').filter({ hasText: 'Sonia Prasad' });
  await row.getByRole('button', { name: 'Approve identity' }).click();
  await page.getByLabel('Verification status').selectOption('verified');
  await row.getByRole('button', { name: 'Approve qualifications' }).click();
  await row.getByRole('link', { name: 'Sonia Prasad' }).click();
  await expect(
    page.getByRole('heading', { name: 'Sonia Prasad', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Qualifications checked', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Phone checked', { exact: true })).toBeVisible();
  await expect(page.getByText('₹750', { exact: true })).toBeVisible();
});

test('mobile navigation, filters and responsive layouts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Good help. Close to home.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('link', { name: 'Find Professionals', exact: true })
    .first()
    .click();
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page
    .getByRole('combobox', { name: 'Distance', exact: true })
    .selectOption('2');
  await page.getByRole('button', { name: 'map view' }).click();
  await expect(page.getByText(/Illustrative map/)).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await role(page, 'Admin');
  await expect(
    page.getByRole('heading', { name: 'Marketplace overview' }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test('commission changes affect new bookings and preserve existing transactions', async ({
  page,
}) => {
  await page.goto('/admin/settings');
  await page
    .getByRole('spinbutton', { name: 'Illustrative commission (%)' })
    .fill('15');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await role(page, 'Customer');
  const id = await requestBooking(page, 15);
  await page.goto(`/admin/bookings/${id}`);
  await expect(page.getByText('Platform fee (15%)')).toBeVisible();
  await expect(page.getByText('₹150', { exact: true })).toBeVisible();
  await page.goto('/admin/bookings/NM-D0001');
  await expect(page.getByText('Platform fee (10%)')).toBeVisible();
});
