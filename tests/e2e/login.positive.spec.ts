import { expect, test } from '@playwright/test';
import { loginTestData } from '../../data/login.data';
import { LoginPage } from '../../pages/LoginPage';

test('signs in with valid credentials and opens the dashboard', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(
    loginTestData.validCredentials.username,
    loginTestData.validCredentials.password,
  );

  await expect(page).toHaveURL(/\/dashboard\/index/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
