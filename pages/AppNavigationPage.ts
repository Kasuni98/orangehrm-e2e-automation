import { type Page } from '@playwright/test';

export class AppNavigationPage {
  constructor(private readonly page: Page) {}

  async openModule(name: string): Promise<void> {
    await this.page.getByRole('link', { name, exact: true }).click();
  }
}
