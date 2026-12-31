import { expect, type Locator, type Page } from '@playwright/test';

export class AdminUsersPage {
  constructor(private readonly page: Page) {}

  async openSystemUsers(): Promise<void> {
    if (!/\/admin\/viewSystemUsers$/.test(this.page.url())) {
      await this.page.goto('/web/index.php/admin/viewSystemUsers');
    }

    await this.page.getByRole('heading', { name: 'System Users', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async searchUser(username: string): Promise<void> {
    const filters = this.page.locator('.oxd-table-filter');
    const usernameField = filters.locator('input').first();

    if (!(await usernameField.isVisible())) {
      await this.page.locator('.oxd-table-filter-header button').click();
    }

    await usernameField.fill(username);
    await filters.getByRole('button', { name: 'Search', exact: true }).click();
  }

  userCard(username: string): Locator {
    return this.page.locator('.oxd-table-card').filter({ hasText: username });
  }

  async updateUserStatus(username: string, status: 'Enabled' | 'Disabled'): Promise<void> {
    const card = this.userCard(username);
    await card.getByRole('button').nth(1).click();
    await this.page.getByRole('heading', { name: 'Edit User', exact: true }).waitFor({
      state: 'visible',
    });

    const statusSelect = this.page.locator('.oxd-form .oxd-select-text').nth(1);
    await statusSelect.click();
    await this.page.locator('.oxd-select-option').getByText(status, { exact: true }).click();
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(this.page.getByText('Successfully Updated', { exact: true })).toBeVisible();
    await this.page.goto('/web/index.php/admin/viewSystemUsers');
    await this.page.getByRole('heading', { name: 'System Users', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async deleteUserCard(card: Locator): Promise<void> {
    await card.getByRole('button').first().click();
    await this.page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' }).click();
    await expect(this.page.getByText('Successfully Deleted', { exact: true })).toBeVisible();
  }
}
