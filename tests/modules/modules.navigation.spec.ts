import { expect, test } from '../../fixtures/auth.fixture';
import { moduleRoutes } from '../../data/modules.data';
import { AppNavigationPage } from '../../pages/AppNavigationPage';

test.describe('Authenticated module navigation', () => {
  for (const module of moduleRoutes) {
    test(`opens the ${module.name} module`, async ({ authenticatedPage }) => {
      const navigation = new AppNavigationPage(authenticatedPage);
      await navigation.openModule(module.name);

      await expect(authenticatedPage).toHaveURL(module.path);
      const moduleContent =
        module.name === 'PIM'
          ? authenticatedPage.locator('.oxd-table')
          : authenticatedPage.getByRole('heading', { name: module.heading, exact: true }).first();
      await expect(moduleContent).toBeVisible({ timeout: 15_000 });
    });
  }
});
