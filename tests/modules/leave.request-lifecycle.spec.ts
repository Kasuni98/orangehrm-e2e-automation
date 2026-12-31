import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { AdminUsersPage } from '../../pages/AdminUsersPage';
import { LeavePage } from '../../pages/LeavePage';
import { LoginPage } from '../../pages/LoginPage';
import { PimEmployeePage } from '../../pages/PimEmployeePage';

test.describe('Leave request lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(120_000);

  test('grants leave to a test-owned employee, applies, and cancels that employee request @mutating', async ({
    authenticatedPage,
    browser,
  }) => {
    const id = randomUUID().replace(/-/g, '').slice(0, 10);
    const firstName = `QAL${id.slice(0, 6)}`;
    const lastName = `Leave${id.slice(6)}`;
    const employeeId = Number.parseInt(randomUUID().replace(/\D/g, '').slice(0, 8), 10).toString();
    const username = `qaleave${id}`;
    const password = `Leave!${id}QAtest9`;
    const fullName = `${firstName} ${lastName}`;
    const comments = `QA Leave ${id}`;
    const leaveDate = new Date();
    const leaveYear = leaveDate.getFullYear();
    const leavePeriod = `${leaveYear}-01-01 - ${leaveYear}-31-12`;
    const leaveDateValue = `${leaveYear}-${String(leaveDate.getDate()).padStart(2, '0')}-${String(
      leaveDate.getMonth() + 1,
    ).padStart(2, '0')}`;
    const employeePage = new PimEmployeePage(authenticatedPage);
    const adminUsersPage = new AdminUsersPage(authenticatedPage);
    const leaveAdmin = new LeavePage(authenticatedPage);
    let employeeCreated = false;
    const employeeContext = await browser.newContext({
      baseURL: 'https://opensource-demo.orangehrmlive.com',
    });

    try {
      test.skip(
        !(await leaveAdmin.hasConfiguredLeavePeriod('US - Vacation')),
        'The shared demo has no configured Vacation leave period.',
      );

      await employeePage.openEmployeeList();
      await employeePage.openAddEmployee();
      employeeCreated = true;
      await employeePage.createEmployeeWithLoginDetails(
        firstName,
        lastName,
        employeeId,
        username,
        password,
      );
      await leaveAdmin.addEmployeeEntitlement(fullName, 'US - Vacation', leavePeriod, '2');

      const employeeBrowserPage = await employeeContext.newPage();
      const loginPage = new LoginPage(employeeBrowserPage);
      await loginPage.open();
      await loginPage.login(username, password);
      await employeeBrowserPage.waitForURL(/\/dashboard\/index/);

      const employeeLeave = new LeavePage(employeeBrowserPage);
      await employeeLeave.applyLeave('US - Vacation', leaveDateValue, comments);
      await employeeLeave.openMyLeaveList();
      const requestRow = employeeLeave.leaveRow(comments);
      await expect(requestRow).toHaveCount(1);
      await employeeLeave.cancelLeave(requestRow);
      await employeeLeave.openMyLeaveList();
      await expect(employeeLeave.leaveRow(comments)).toContainText('Cancelled');
    } finally {
      await employeeContext.close();
      if (employeeCreated) {
        await adminUsersPage.openSystemUsers();
        await adminUsersPage.searchUser(username);
        const userCard = adminUsersPage.userCard(username);
        const userCount = await userCard.count();
        if (userCount > 1) {
          throw new Error(`Expected at most one test-owned user named ${username}, found ${userCount}.`);
        }
        if (userCount === 1) {
          await adminUsersPage.deleteUserCard(userCard);
          await expect(userCard).toHaveCount(0);
        }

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
      }

    }
  });
});
