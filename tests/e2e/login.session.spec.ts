import { expect, test } from '../../fixtures/auth.fixture';

test('keeps the user authenticated after refreshing the dashboard', async ({
  authenticatedPage,
}) => {
  await authenticatedPage.reload();

  await expect(authenticatedPage).toHaveURL(/\/dashboard\/index/);
  await expect(
    authenticatedPage.getByRole('heading', { name: 'Dashboard' }),
  ).toBeVisible();
});
