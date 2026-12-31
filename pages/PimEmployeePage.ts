import { expect, type Locator, type Page } from '@playwright/test';

export class PimEmployeePage {
  constructor(private readonly page: Page) {}

  async openEmployeeList(): Promise<void> {
    if (!/\/pim\/viewEmployeeList$/.test(this.page.url())) {
      await this.page.goto('/web/index.php/pim/viewEmployeeList', { waitUntil: 'commit' });
    }

    await this.page.getByRole('heading', { name: 'Employee Information' }).waitFor({
      state: 'visible',
    });
  }

  async openAddEmployee(): Promise<void> {
    await this.page.getByRole('link', { name: 'Add Employee', exact: true }).click();
  }

  async createEmployee(firstName: string, lastName: string, employeeId: string): Promise<void> {
    await this.page.getByPlaceholder('First Name').fill(firstName);
    await this.page.getByPlaceholder('Last Name').fill(lastName);
    await this.employeeIdField().fill(employeeId);
    await expect(this.employeeIdField()).toHaveValue(employeeId);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(this.page.getByText('Successfully Saved', { exact: true })).toBeVisible();
  }

  async createEmployeeWithLoginDetails(
    firstName: string,
    lastName: string,
    employeeId: string,
    username: string,
    password: string,
  ): Promise<void> {
    const form = this.page.locator('.oxd-form');
    await form.getByPlaceholder('First Name').fill(firstName);
    await form.getByPlaceholder('Last Name').fill(lastName);
    await this.employeeIdField().fill(employeeId);
    await expect(this.employeeIdField()).toHaveValue(employeeId);
    await this.page.locator('.oxd-switch-input').click();
    await expect(form.getByRole('checkbox')).toBeChecked();
    await form.getByRole('textbox').nth(4).fill(username);
    await form.locator('input[type="password"]').nth(0).fill(password);
    await form.locator('input[type="password"]').nth(1).fill(password);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    await this.page.waitForURL(/\/pim\/viewPersonalDetails\/empNumber\/\d+$/);
    await expect(this.page.getByPlaceholder('First Name')).toHaveValue(firstName);
  }

  private employeeIdField(): Locator {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.getByText('Employee Id', { exact: true }) })
      .getByRole('textbox');
  }

  async updateLastName(lastName: string): Promise<void> {
    await this.page.getByPlaceholder('Last Name').fill(lastName);
    await this.page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(this.page.getByText('Successfully Updated', { exact: true })).toBeVisible();
  }

  async searchEmployeeByFirstName(firstName: string): Promise<void> {
    const filterToggle = this.page.locator('.oxd-table-filter-header button');
    await filterToggle.waitFor({ state: 'visible' });
    const employeeNameFilter = this.page
      .locator('.oxd-table-filter')
      .getByPlaceholder('Type for hints...')
      .first();
    const filterIconClass = await filterToggle.locator('i').getAttribute('class');

    if (filterIconClass?.includes('caret-down') || !(await employeeNameFilter.isVisible())) {
      await filterToggle.click();
    }

    await employeeNameFilter.waitFor({ state: 'visible' });
    await employeeNameFilter.fill(firstName);
    const employeeOption = this.page.getByRole('option').filter({ hasText: firstName }).first();
    await employeeOption.waitFor({ state: 'visible' });
    await employeeOption.click();
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
  }

  employeeRow(firstName: string): Locator {
    return this.page.getByRole('row').filter({ hasText: firstName });
  }

  async deleteEmployeeFromRow(row: Locator): Promise<void> {
    await row.getByRole('button').nth(1).click();
    await this.page.getByRole('button', { name: /Yes, Delete/ }).click();
  }
}
