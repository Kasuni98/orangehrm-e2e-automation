import { expect, test } from '@playwright/test';
import { loginViewports } from '../../data/login.data';
import { LoginPage } from '../../pages/LoginPage';

for (const { name, viewport } of loginViewports) {
  test(`login page fits the ${name} viewport`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const loginPage = new LoginPage(page);
    await loginPage.open();

    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      )
      .toBe(true);
  });
}
