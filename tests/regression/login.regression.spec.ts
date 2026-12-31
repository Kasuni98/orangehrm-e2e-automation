import { expect, test } from '@playwright/test';
import { loginTestData } from '../../data/login.data';
import { LoginPage } from '../../pages/LoginPage';

test('login form remains usable after a rejected sign-in attempt', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(
    loginTestData.invalidCredentials.username,
    loginTestData.invalidCredentials.password,
  );

  await expect(page.getByText('Invalid credentials', { exact: true })).toBeVisible();
  await expect(loginPage.usernameInput).toBeVisible();
  await expect(loginPage.passwordInput).toBeVisible();
  await expect(loginPage.loginButton).toBeEnabled();
});
