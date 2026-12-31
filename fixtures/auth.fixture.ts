import { expect, test as base, type Page } from '@playwright/test';
import { loginTestData } from '../data/login.data';
import { LoginPage } from '../pages/LoginPage';

type AuthFixtures = {
  authenticatedPage: Page;
};

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login(
      loginTestData.validCredentials.username,
      loginTestData.validCredentials.password,
    );
    await page.waitForURL(/\/dashboard\/index/);
    await use(page);
  },
});

export { expect };
