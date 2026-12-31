import { expect, test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test('uses HTTPS and masks password input without exposing it in the URL', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();

  await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  await loginPage.passwordInput.fill('non-sensitive-test-value');

  expect(new URL(page.url()).protocol).toBe('https:');
  expect(page.url()).not.toContain('non-sensitive-test-value');
});
