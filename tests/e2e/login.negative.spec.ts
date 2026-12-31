import { expect, test } from '@playwright/test';
import { loginTestData } from '../../data/login.data';
import { LoginPage } from '../../pages/LoginPage';

test('rejects invalid credentials without leaving the login page', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(
    loginTestData.invalidCredentials.username,
    loginTestData.invalidCredentials.password,
  );

  await expect(page.getByText('Invalid credentials', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/auth\/login/);
});

test('shows required-field messages when both credentials are missing', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.submit();

  await expect(page.getByText('Required', { exact: true })).toHaveCount(2);
  await expect(page).toHaveURL(/\/auth\/login/);
});
