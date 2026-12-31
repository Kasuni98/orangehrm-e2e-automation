import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { PimEmployeePage } from '../../pages/PimEmployeePage';

test.describe('PIM employee record lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(60_000);

  test('creates, edits, and deletes only the employee created by this test @mutating', async ({
    authenticatedPage,
  }) => {
    const employeePage = new PimEmployeePage(authenticatedPage);
    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 16);
    const firstName = `QA${uniqueId.slice(0, 8)}`;
    const originalLastName = `Temp${uniqueId.slice(8, 12)}`;
    const updatedLastName = `Edit${uniqueId.slice(12, 16)}`;
    const employeeId = Number.parseInt(randomUUID().replace(/\D/g, '').slice(0, 8), 10).toString();
    let employeeCreated = false;

    try {
      await employeePage.openEmployeeList();
      await employeePage.openAddEmployee();
      await employeePage.createEmployee(firstName, originalLastName, employeeId);
      employeeCreated = true;
      await employeePage.openEmployeeList();
      await employeePage.searchEmployeeByFirstName(firstName);
      const employeeRow = employeePage.employeeRow(firstName);
      await expect(employeeRow).toHaveCount(1);
      await employeeRow.getByRole('button').first().click();
      await expect(authenticatedPage).toHaveURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+$/, {
        timeout: 15_000,
      });
      await expect(authenticatedPage.getByPlaceholder('Last Name')).toHaveValue(originalLastName);

      await employeePage.updateLastName(updatedLastName);
      await authenticatedPage.reload();
      await expect(authenticatedPage.getByPlaceholder('Last Name')).toHaveValue(updatedLastName);
    } finally {
      if (employeeCreated) {
        await employeePage.openEmployeeList();
        await employeePage.searchEmployeeByFirstName(firstName);
        const employeeRow = employeePage.employeeRow(firstName);
        const rowCount = await employeeRow.count();

        if (rowCount > 1) {
          throw new Error(`Expected at most one temporary employee named ${firstName}, found ${rowCount}.`);
        }

        if (rowCount === 1) {
          await employeePage.deleteEmployeeFromRow(employeeRow);
          await expect(employeeRow).toHaveCount(0);
        }
      }
    }
  });
});
