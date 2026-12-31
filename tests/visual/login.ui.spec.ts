import { expect, test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test('login controls are visible, usable, and keyboard focusable', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();

  await expect(loginPage.usernameInput).toBeVisible();
  await expect(loginPage.passwordInput).toBeVisible();
  await expect(loginPage.loginButton).toBeVisible();
  await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

  await loginPage.usernameInput.focus();
  await expect(loginPage.usernameInput).toBeFocused();
});
