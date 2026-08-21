import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    localStorage.clear();
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.deleteDatabase('noforgets');
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
      request.onblocked = () =>
        reject(new Error('IndexedDB deletion was blocked'));
    });
  });
  await page.reload();
});

test('creates, completes, reloads, and undoes a daily routine', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Get started' }).click();
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Create a routine' })
    .click();
  await page.getByLabel('Routine name').fill('Water the flowers');
  await page.getByRole('button', { name: 'Save routine' }).click();
  await expect(
    page.getByRole('heading', { name: 'Water the flowers' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Water the flowers' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Mark Water the flowers done' })
    .click();
  await expect(
    page.getByRole('button', {
      name: 'Undo completion for Water the flowers',
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', {
      name: 'Undo completion for Water the flowers',
    }),
  ).toBeVisible();
  await page
    .getByRole('button', {
      name: 'Undo completion for Water the flowers',
    })
    .click();
  await expect(
    page.getByRole('button', { name: 'Mark Water the flowers done' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'Mark Water the flowers done' }),
  ).toBeVisible();
});

test('onboards once and navigates the empty application', async ({ page }) => {
  await expect(
    page.getByRole('heading', { name: 'Small routines, gently remembered.' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Get started' }).click();
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await page.getByRole('link', { name: 'Routines' }).click();
  await expect(
    page.getByRole('heading', { name: 'No routines yet' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByText(/nothing is sent to a server/i)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
});

test('fits a narrow viewport without horizontal overflow', async ({ page }) => {
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  const hasOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Create a routine' }),
  ).toBeVisible();
});

test('manages an interval routine and its completion history', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Get started' }).click();
  await page
    .getByRole('main')
    .getByRole('link', { name: 'Create a routine' })
    .click();
  await page.getByLabel('Routine name').fill('Change the sheets');
  await page.getByLabel('Every N days').check();
  await page.getByLabel('Number of days').fill('3');
  await expect(page.getByText(/Every 3 days, starting/)).toBeVisible();
  await page.getByRole('button', { name: 'Save routine' }).click();
  await page
    .getByRole('button', { name: 'Mark Change the sheets done' })
    .click();
  await page.getByRole('link', { name: 'Routines' }).click();
  await page.getByRole('link', { name: 'Change the sheets' }).click();
  await expect(
    page.getByRole('heading', { name: 'Recent history' }),
  ).toBeVisible();
  await expect(page.getByText('Completed', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pause routine' }).click();
  await expect(page.getByText('Paused', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Resume routine' }).click();
  await page.getByRole('button', { name: 'Edit routine' }).click();
  await page.getByLabel('Routine name').fill('Fresh sheets');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(
    page.getByRole('heading', { name: 'Fresh sheets' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Delete routine' }).click();
  await page.getByRole('button', { name: 'Keep routine' }).click();
  await expect(
    page.getByRole('heading', { name: 'Fresh sheets' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Delete routine' }).click();
  await page.getByRole('button', { name: 'Delete permanently' }).click();
  await expect(
    page.getByRole('heading', { name: 'No routines yet' }),
  ).toBeVisible();
});

test('keeps the shell and local routine workflow available offline', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Offline service-worker journey is covered in Chromium; core persistence runs in every engine.',
  );
  await page.getByRole('button', { name: 'Skip introduction' }).click();
  await page.evaluate(() => navigator.serviceWorker.ready);
  if (!(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))))
    await page.reload();
  expect(
    await page.evaluate(async () => Boolean(await caches.match('/index.html'))),
  ).toBe(true);
  await context.setOffline(true);
  await expect(page.getByText(/You’re offline/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await page.getByRole('link', { name: 'Create a routine' }).first().click();
  await page.getByLabel('Routine name').fill('Offline vitamins');
  await page.getByRole('button', { name: 'Save routine' }).click();
  await expect(
    page.getByRole('heading', { name: 'Offline vitamins' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Mark Offline vitamins done' })
    .click();
  await expect(
    page.getByRole('button', { name: 'Undo completion for Offline vitamins' }),
  ).toBeVisible();
  await context.setOffline(false);
});
