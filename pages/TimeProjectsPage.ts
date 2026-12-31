import { expect, type Locator, type Page } from '@playwright/test';

export class TimeProjectsPage {
  constructor(private readonly page: Page) {}

  async openProjects(): Promise<void> {
    if (!/\/time\/viewProjects$/.test(this.page.url())) {
      await this.page.goto('/web/index.php/time/viewProjects', { waitUntil: 'commit' });
    }

    await this.page.getByRole('heading', { name: 'Projects', exact: true }).waitFor({
      state: 'visible',
    });
    const filterToggle = this.page.locator('.oxd-table-filter-header button');
    const resetButton = this.page.getByRole('button', { name: 'Reset', exact: true });

    if (!(await resetButton.isVisible())) {
      await filterToggle.click();
    }

    await this.page.getByRole('button', { name: 'Reset', exact: true }).click();
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(this.page.locator('.oxd-table-card').first()).toBeVisible({ timeout: 15_000 });
  }

  async openAddProject(): Promise<void> {
    await this.page.locator('button').filter({ hasText: 'Add' }).first().click();
    await this.page.getByRole('heading', { name: 'Add Project', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async createProject(name: string): Promise<void> {
    const form = this.page.locator('.oxd-form');
    await form.getByRole('textbox').first().fill(name);
    const customerField = form.getByPlaceholder('Type for hints...').first();
    await customerField.fill('Internal');
    const customerOption = this.page.getByRole('option', { name: 'Internal', exact: true });
    await customerOption.waitFor({ state: 'visible' });
    await customerOption.click();
    await expect(customerField).toHaveValue('Internal');
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    await this.page.waitForURL(/\/time\/saveProject\/\d+$/);
    await this.page.getByRole('heading', { name: 'Edit Project', exact: true }).waitFor({
      state: 'visible',
    });
    await expect(this.page.locator('.oxd-form').getByRole('textbox').first()).toHaveValue(name);
  }

  projectRow(name: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async editProject(updatedName: string): Promise<void> {
    await this.page.getByRole('heading', { name: 'Edit Project', exact: true }).waitFor({
      state: 'visible',
    });
    const projectName = this.page.locator('.oxd-form').getByRole('textbox').first();
    const validationResponse = this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/v2/time/validation/project-name') &&
        response.status() === 200,
      { timeout: 10_000 },
    );
    await projectName.fill(updatedName);
    await projectName.press('Tab');
    await validationResponse;
    const projectId = this.page.url().match(/\/time\/saveProject\/(\d+)$/)?.[1];
    if (!projectId) {
      throw new Error('Could not determine the edited project ID from the URL.');
    }

    const updateResponse = this.page.waitForResponse(
      (response) =>
        response.url().includes(`/api/v2/time/projects/${projectId}`) &&
        response.request().method() === 'PUT',
      { timeout: 15_000 },
    );
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    const response = await updateResponse;
    if (!response.ok()) {
      throw new Error(`Project update failed with status ${response.status()}.`);
    }

    await expect(this.page.getByText('Successfully Updated', { exact: true })).toBeVisible();
    await this.page.goto('/web/index.php/time/viewProjects', { waitUntil: 'commit' });
  }

  async deleteProject(row: Locator): Promise<void> {
    await row.getByRole('button').first().click();
    await this.page.getByRole('button', { name: /Yes, Delete/ }).click();
  }
}
