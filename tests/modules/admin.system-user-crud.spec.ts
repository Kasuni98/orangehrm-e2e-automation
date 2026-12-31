import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { AdminUsersPage } from '../../pages/AdminUsersPage';
import { PimEmployeePage } from '../../pages/PimEmployeePage';

test.describe('Admin system user lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(90_000);

  test('creates, edits, and deletes only the user and employee created by this test @mutating', async ({
    authenticatedPage,
  }) => {
    const adminUsersPage = new AdminUsersPage(authenticatedPage);
    const employeePage = new PimEmployeePage(authenticatedPage);
    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 12);
    const firstName = `QA${uniqueId.slice(0, 8)}`;
    const lastName = `User${uniqueId.slice(8)}`;
    const employeeId = Number.parseInt(randomUUID().replace(/\D/g, '').slice(0, 8), 10).toString();
    const username = `qauser${uniqueId}`;
    const password = `Orange!${uniqueId}Aa9`;
    let employeeMayExist = false;

    try {
      await employeePage.openEmployeeList();
      await employeePage.openAddEmployee();
      employeeMayExist = true;
      await employeePage.createEmployeeWithLoginDetails(
        firstName,
        lastName,
        employeeId,
        username,
        password,
      );

      await adminUsersPage.openSystemUsers();
      await adminUsersPage.searchUser(username);
      const userCard = adminUsersPage.userCard(username);
      await expect(userCard).toHaveCount(1);
      await expect(userCard).toContainText('Enabled');

      await adminUsersPage.updateUserStatus(username, 'Disabled');
      await adminUsersPage.searchUser(username);
      await expect(adminUsersPage.userCard(username)).toContainText('Disabled');

      await adminUsersPage.deleteUserCard(adminUsersPage.userCard(username));
      await adminUsersPage.searchUser(username);
      await expect(adminUsersPage.userCard(username)).toHaveCount(0);
      employeeMayExist = true;

      await employeePage.openEmployeeList();
      await employeePage.searchEmployeeByFirstName(firstName);
      const employeeRow = employeePage.employeeRow(firstName);
      const employeeCount = await employeeRow.count();

      if (employeeCount > 1) {
        throw new Error(`Expected at most one test-owned employee named ${firstName}, found ${employeeCount}.`);
      }

      if (employeeCount === 1) {
        await employeePage.deleteEmployeeFromRow(employeeRow);
        await expect(employeeRow).toHaveCount(0);
      }

      employeeMayExist = false;
    } finally {
      if (employeeMayExist) {
        await adminUsersPage.openSystemUsers();
        await adminUsersPage.searchUser(username);
        const userCard = adminUsersPage.userCard(username);
        const userCount = await userCard.count();

        if (userCount > 1) {
          throw new Error(`Expected at most one test-owned user named ${username}, found ${userCount}.`);
        }

        if (userCount === 1) {
          await adminUsersPage.deleteUserCard(userCard);
        }

        await employeePage.openEmployeeList();
        await employeePage.searchEmployeeByFirstName(firstName);
        const employeeRow = employeePage.employeeRow(firstName);
        const employeeCount = await employeeRow.count();

        if (employeeCount > 1) {
          throw new Error(
            `Expected at most one test-owned employee named ${firstName}, found ${employeeCount}.`,
          );
        }

        if (employeeCount === 1) {
          await employeePage.deleteEmployeeFromRow(employeeRow);
          await expect(employeeRow).toHaveCount(0);
        }
      }
    }
  });
});
