import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import process from 'node:process';
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_CORE || 'playwright-core',
);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:4183',
    serviceWorkers: 'block',
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  const id = 'a'.repeat(24);
  let live = false,
    posts = 0;
  await page.route('**/*', async (route) => {
    const request = route.request(),
      url = new URL(request.url()),
      path = url.pathname;
    if (path.endsWith('/services') && request.resourceType() === 'fetch')
      return route.fulfill({
        json: live
          ? [
              {
                _id: id,
                title: 'Test Service',
                price: 499,
                category: 'Plumbers',
              },
            ]
          : [],
      });
    if (path.endsWith('/bookings') && request.method() === 'POST') {
      posts++;
      const body = request.postDataJSON();
      assert.equal(body.totalAmount, 548);
      return route.fulfill({
        status: posts === 1 ? 500 : 201,
        json: { ...body, _id: 'mock-booking' },
      });
    }
    if (path.endsWith('/mybookings')) return route.fulfill({ json: [] });
    if (path.endsWith('/users/profile'))
      return route.fulfill({ json: { phone: '9999999999', name: 'Example' } });
    if (path.endsWith('/send-otp'))
      return route.fulfill({ json: { local: true } });
    if (path.endsWith('/verify-otp'))
      return route.fulfill({ json: { token: 'mock', role: 'customer' } });
    if (
      url.origin === 'http://127.0.0.1:4183' &&
      request.method() === 'GET' &&
      request.resourceType() !== 'fetch'
    )
      return route.continue();
    return route.abort();
  });
  const see = (text) => page.getByText(text).first().waitFor();
  const click = (name) =>
    page.getByRole('button', { name, exact: true }).first().click();
  const widths = [
    320, 360, 375, 390, 412, 430, 768, 820, 1024, 1280, 1366, 1440, 1920,
  ];
  const overflow = [];
  for (const [path, selector] of [
    ['/', 'main h1'],
    ['/services', '.service-list-card'],
    ['/services/s1', '.booking-card'],
    ['/auth', 'form'],
    ['/cart', 'main h1'],
  ]) {
    await page.goto(path);
    await page.locator(selector).first().waitFor();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 820 });
      await page.waitForTimeout(100);
      const size = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      if (size > width) overflow.push([path, width, size]);
    }
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  await page.locator('nav a[href="/services"]').click();
  await click('Filters');
  await page.locator('.sidebar').getByText('Plumbers').click();
  await click('Close filters');
  await page
    .locator('.service-list-title')
    .filter({ hasText: 'Tap, Showerhead' })
    .waitFor();
  console.log('overflow', overflow);
  await page.goto('/');
  await page.locator('.location-select').selectOption('Raipur');
  await page.locator('main input[type=search]').fill('SOFa');
  await page
    .getByRole('option', { name: 'Fabric Sofa & Cushion Shampooing' })
    .waitFor();
  await page.locator('main input[type=search]').press('ArrowDown');
  await page.locator('main input[type=search]').press('Escape');
  assert.equal(await page.locator('main [role=listbox]').isVisible(), false);
  await page.locator('main input[type=search]').press('Enter');
  await page
    .locator('.service-list-title')
    .filter({ hasText: 'Fabric Sofa & Cushion Shampooing' })
    .waitFor();
  assert.equal(await page.locator('.service-list-card').count(), 1);
  await page.locator('.service-list-card a').click();
  await page.locator('.booking-card').waitFor();
  await page.goBack();
  await page
    .locator('.service-list-title')
    .filter({ hasText: 'Fabric Sofa & Cushion Shampooing' })
    .waitFor();
  await page.goto(
    '/services?category=cleaning-pest-control&rating=4.7&max=550&sort=low',
  );
  await page.locator('.service-list-title').first().waitFor();
  assert.deepEqual(
    await page.locator('.service-list-title').allTextContents(),
    ['Intense Bathroom Deep Cleaning', 'Fabric Sofa & Cushion Shampooing'],
  );
  await page.locator('.sort-select').selectOption('high');
  await page.waitForFunction(
    () =>
      document.querySelector('.service-list-title')?.textContent ===
      'Fabric Sofa & Cushion Shampooing',
  );
  await page.goto('/services?max=1');
  await see(/No matching services/);
  await page.goto('/services/invalid');
  await see(/404/);
  await page.goto('/services/s-pl-1');
  await see(/Estimated total.*184/);
  await page.locator('[type=checkbox]').first().check();
  await see(/Estimated total.*341/);
  await page.locator('[type=checkbox]').last().check();
  await see(/Estimated total.*707/);
  await page.locator('[type=checkbox]').last().uncheck();
  await see(/Estimated total.*341/);
  async function selectTime() {
    await page.locator('[type=date]').fill('2099-10-10');
    await page.locator('main select').selectOption('11:00');
  }
  await selectTime();
  await click('Add to cart');
  await see(/Qty 1/);
  await page.reload();
  await see(/Qty 1/);
  assert.equal(await page.locator('.location-select').inputValue(), 'Raipur');
  await see(/Estimated total.*341/);
  await page.locator('article a').first().click();
  await page.locator('[type=checkbox]').first().uncheck();
  await click('Update cart');
  await see(/Estimated total.*184/);
  await click('Increase quantity');
  await see(/Qty 2/);
  await click('Decrease quantity');
  await click('Remove');
  await see(/cart is empty/);
  live = true;
  await page.goto('/services/s-pt-3');
  await see(/Estimated total.*8,448/);
  await page.goto('/services/' + id);
  await selectTime();
  await click('Book now');
  await page.getByText('Sign in to continue').click();
  await page.fill('[name=phone]', '9999999999');
  await click('Send OTP');
  await page.fill('[name=otp]', '123456');
  await click('Verify and sign in');
  for (const [key, value] of Object.entries({
    name: 'Sample User',
    address: 'Test building, Sample street',
    phone: '9999999999',
    pin: '492001',
  }))
    await page.fill('[name=' + key + ']', value);
  await page.check('[name=payment]');
  await page.fill('[name=pin]', '000000');
  await click('Request booking');
  await see(/valid six-digit PIN/);
  assert.equal(posts, 0);
  await page.fill('[name=pin]', '492001');
  await click('Request booking');
  await see(/Request failed/);
  await page.locator('form.stack').evaluate((form) => {
    form.requestSubmit();
    form.requestSubmit();
  });
  await see('Booking request received');
  assert.equal(posts, 2);
  await page.getByText('My bookings', { exact: true }).click();
  await see('No bookings yet.');
  await page.getByText('Manage profile').click();
  await see('Save profile');
  await click('Sign out');
  await see('Send OTP');
  await page.goto('/profile');
  await see('Send OTP');
  assert.deepEqual(errors, []);
  assert.deepEqual(overflow, []);
  console.log('Browser checks passed');
} finally {
  await browser.close();
}
