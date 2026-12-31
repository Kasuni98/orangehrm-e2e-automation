import { expect, test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test('login form accepts username and password input', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();

  await loginPage.usernameInput.fill('test-user');
  await loginPage.passwordInput.fill('test-password');

  await expect(loginPage.usernameInput).toHaveValue('test-user');
  await expect(loginPage.passwordInput).toHaveValue('test-password');
  await expect(loginPage.loginButton).toBeEnabled();
});
