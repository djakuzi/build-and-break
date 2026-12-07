import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context, baseURL }) => {
  if (!baseURL) throw new Error('Missing local static base');
  const origin = new URL(baseURL).origin;
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  );
});

test('mounts the production shell and reloads at its project base', async ({
  page,
  baseURL,
  browser,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const requestFailures: string[] = [];
  const external: string[] = [];
  const scripts: number[] = [];
  if (!baseURL) throw new Error('Missing local static base');
  const origin = new URL(baseURL).origin;
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('requestfailed', (request) => requestFailures.push(request.url()));
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== origin) external.push(request.url());
  });
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.status());
  });
  const result = await page.goto('./', { waitUntil: 'load' });
  expect(result?.status()).toBe(200);
  await expect(page).toHaveTitle('Rivet Paradox');
  await expect(page.getByRole('heading', { name: 'Rivet Paradox', exact: true })).toBeVisible();
  await expect(page.locator('#app p')).toHaveText('Project Foundation');
  await expect(page.locator('#app')).toHaveAttribute('data-v-app', '');
  expect(new URL(page.url()).pathname).toBe('/build-and-break/');
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.every((code) => code === 200)).toBe(true);
  const reload = await page.reload({ waitUntil: 'load' });
  expect(reload?.status()).toBe(200);
  await expect(page.locator('#app main')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Rivet Paradox', exact: true })).toBeVisible();
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(requestFailures).toEqual([]);
  expect(external).toEqual([]);
  console.log(
    'F06_E2E_BROWSER ' +
      JSON.stringify({
        version: browser.version(),
        scripts,
        pageErrors,
        consoleErrors,
        requestFailures,
        external,
      }),
  );
});

test('fresh browser context does not inherit test storage', async ({
  browser,
  context,
  page,
  baseURL,
}) => {
  if (!baseURL) throw new Error('Missing local static base');
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Rivet Paradox', exact: true })).toBeVisible();
  await context.addCookies([{ name: 'rivet_f06_synthetic', value: '1', url: baseURL }]);
  expect((await context.cookies()).some((cookie) => cookie.name === 'rivet_f06_synthetic')).toBe(
    true,
  );
  const second = await browser.newContext({ baseURL, serviceWorkers: 'block' });
  try {
    await second.route(
      (url) => url.origin !== new URL(baseURL).origin,
      (route) => route.abort(),
    );
    expect(await second.cookies()).toEqual([]);
    const fresh = await second.newPage();
    await fresh.goto('./');
    await expect(fresh.getByRole('heading', { name: 'Rivet Paradox', exact: true })).toBeVisible();
    expect((await second.cookies()).some((cookie) => cookie.name === 'rivet_f06_synthetic')).toBe(
      false,
    );
  } finally {
    await second.close();
  }
});
