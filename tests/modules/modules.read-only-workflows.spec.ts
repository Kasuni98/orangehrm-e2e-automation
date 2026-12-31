import { expect, test } from '../../fixtures/auth.fixture';
import { AppNavigationPage } from '../../pages/AppNavigationPage';

test('opens the My Leave list from the Leave module menu', async ({ authenticatedPage }) => {
  const navigation = new AppNavigationPage(authenticatedPage);
  await navigation.openModule('Leave');
  await authenticatedPage.getByLabel('Topbar Menu').getByText('My Leave', { exact: true }).click();

  await expect(authenticatedPage).toHaveURL(/\/leave\/viewMyLeaveList$/);
  await expect(
    authenticatedPage.getByRole('heading', { name: 'My Leave List', exact: true }),
  ).toBeVisible();
});

test('opens Contact Details from the signed-in employee profile', async ({
  authenticatedPage,
}) => {
  const navigation = new AppNavigationPage(authenticatedPage);
  await navigation.openModule('My Info');
  await authenticatedPage.getByRole('tab', { name: 'Contact Details' }).click();

  await expect(authenticatedPage).toHaveURL(/\/pim\/contactDetails\/empNumber\/\d+$/);
  await expect(authenticatedPage.getByText('Street 1', { exact: true })).toBeVisible({
    timeout: 15_000,
  });
});

test('validates employee selection before viewing timesheets', async ({
  authenticatedPage,
}) => {
  const navigation = new AppNavigationPage(authenticatedPage);
  await navigation.openModule('Time');
  await authenticatedPage.getByRole('button', { name: 'View', exact: true }).first().click();

  await expect(authenticatedPage.getByText('Required', { exact: true })).toBeVisible();
  await expect(authenticatedPage).toHaveURL(/\/time\/viewEmployeeTimesheet$/);
});

test('shows the Buzz feed and post composer without publishing content', async ({
  authenticatedPage,
}) => {
  const navigation = new AppNavigationPage(authenticatedPage);
  await navigation.openModule('Buzz');

  await expect(
    authenticatedPage.getByRole('heading', { name: 'Buzz', exact: true }),
  ).toBeVisible();
  await expect(
    authenticatedPage.getByRole('textbox', { name: "What's on your mind?" }),
  ).toBeVisible();
  await expect(authenticatedPage.getByRole('button', { name: 'Post', exact: true })).toBeVisible();
});

test('validates required fields before saving a Performance review', async ({
  authenticatedPage,
}) => {
  const navigation = new AppNavigationPage(authenticatedPage);
  await navigation.openModule('Performance');
  await authenticatedPage.goto('/web/index.php/performance/saveReview');
  await expect(authenticatedPage.getByRole('heading', { name: 'Add Review' })).toBeVisible();

  await authenticatedPage.getByRole('button', { name: 'Save', exact: true }).click();

  const validationMessages = authenticatedPage.locator('.oxd-input-field-error-message');
  await expect(validationMessages).toHaveText([
    'Required',
    'Required',
    'Required',
    'Required',
    'Required',
  ]);
});
