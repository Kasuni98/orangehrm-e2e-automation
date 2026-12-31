import { expect, type Locator, type Page } from '@playwright/test';

export class LeavePage {
  constructor(private readonly page: Page) {}

  async hasConfiguredLeavePeriod(leaveType: string): Promise<boolean> {
    await this.page.goto('/web/index.php/leave/addLeaveEntitlement', { waitUntil: 'commit' });
    await this.page.getByText('Add Leave Entitlement', { exact: true }).waitFor({
      state: 'visible',
    });

    const selects = this.page.locator('.oxd-form .oxd-select-text');
    await selects.nth(0).click();
    await this.page.getByRole('option', { name: leaveType, exact: true }).click();
    await selects.nth(1).click();
    const periodOptions = this.page.getByRole('option');
    await periodOptions.first().waitFor({ state: 'visible', timeout: 15_000 });
    const options = await periodOptions.allTextContents();
    return options.some(
      (option) => !['-- Select --', 'No Records Found'].includes(option.trim()),
    );
  }

  async addEmployeeEntitlement(
    employeeName: string,
    leaveType: string,
    period: string,
    days: string,
  ): Promise<void> {
    await this.page.goto('/web/index.php/leave/addLeaveEntitlement', { waitUntil: 'commit' });
    await this.page.getByText('Add Leave Entitlement', { exact: true }).waitFor({
      state: 'visible',
    });

    const employeeField = this.page.getByPlaceholder('Type for hints...').first();
    await employeeField.fill(employeeName.split(' ')[0]);
    const employeeOption = this.page
      .getByRole('option')
      .filter({ hasText: employeeName.split(' ')[0] })
      .first();
    await employeeOption.waitFor({ state: 'visible', timeout: 30_000 });
    await employeeOption.click();

    const selects = this.page.locator('.oxd-form .oxd-select-text');
    await selects.nth(0).click();
    await this.page.getByRole('option', { name: leaveType, exact: true }).click();
    await selects.nth(1).click();
    await this.page.getByRole('option', { name: period, exact: true }).click();
    await this.page.locator('.oxd-form input').last().fill(days);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    const updateDialog = this.page.getByRole('dialog');
    await updateDialog.waitFor({ state: 'visible', timeout: 10_000 });
    const entitlementResponse = this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/v2/leave/leave-entitlements') &&
        response.request().method() === 'POST',
      { timeout: 20_000 },
    );
    await updateDialog.getByRole('button', { name: 'Confirm', exact: true }).click();
    const response = await entitlementResponse;
    if (!response.ok()) {
      throw new Error(`Leave entitlement save failed with status ${response.status()}.`);
    }
  }

  async openMyLeaveList(): Promise<void> {
    await this.page.goto('/web/index.php/leave/viewMyLeaveList', { waitUntil: 'commit' });
    await this.page.getByRole('heading', { name: 'My Leave List', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async applyLeave(leaveType: string, date: string, comments: string): Promise<void> {
    await this.page.goto('/web/index.php/leave/applyLeave', { waitUntil: 'commit' });
    await this.page.getByRole('heading', { name: 'Apply Leave', exact: true }).waitFor({
      state: 'visible',
    });
    const leaveTypeSelect = this.page.locator('.oxd-form .oxd-select-text').first();
    await leaveTypeSelect.click();
    await this.page.getByRole('option', { name: leaveType, exact: true }).click();
    const dateFields = this.page.getByPlaceholder('yyyy-dd-mm');
    await dateFields.nth(0).fill(date);
    await dateFields.nth(0).press('Tab');
    await expect(dateFields.nth(0)).toHaveValue(date);
    await dateFields.nth(1).fill(date);
    await dateFields.nth(1).press('Tab');
    await expect(dateFields.nth(1)).toHaveValue(date);
    await this.page.locator('.oxd-form textarea').fill(comments);
    await this.page.getByRole('button', { name: 'Apply', exact: true }).click();
    await expect(this.page.getByText('Successfully Saved', { exact: true })).toBeVisible();
  }

  leaveRow(comments: string): Locator {
    return this.page.locator('.oxd-table-card').filter({ hasText: comments });
  }

  async cancelLeave(row: Locator): Promise<void> {
    await row.getByRole('button').first().click();
    await expect(row).toContainText('Cancelled');
  }
}
