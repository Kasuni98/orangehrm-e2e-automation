import { type Locator, type Page } from '@playwright/test';

export class BuzzPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    if (!/\/buzz\/viewBuzz$/.test(this.page.url())) {
      await this.page.getByRole('link', { name: 'Buzz', exact: true }).click();
    }
    await this.page.getByRole('heading', { name: 'Buzz', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async createPost(text: string): Promise<void> {
    await this.page.getByPlaceholder("What's on your mind?").fill(text);
    await this.page.getByRole('button', { name: 'Post', exact: true }).click();
  }

  postCard(uniqueText: string): Locator {
    return this.page.locator('.oxd-sheet.orangehrm-buzz').filter({ hasText: uniqueText });
  }

  async editPost(card: Locator, updatedText: string): Promise<void> {
    await card.locator('button').first().click();
    await card.getByText('Edit Post', { exact: true }).click();

    const editDialog = this.page.getByRole('dialog');
    await editDialog.locator('textarea').fill(updatedText);
    await editDialog.getByRole('button', { name: 'Post', exact: true }).click();
  }

  async deletePost(card: Locator): Promise<void> {
    const deleteOption = card.getByText('Delete Post', { exact: true });
    if (!(await deleteOption.isVisible())) {
      await card.locator('button').first().click();
    }

    await deleteOption.click();
    await this.page
      .getByRole('dialog')
      .getByRole('button', { name: /Yes, Delete/ })
      .click();
  }
}
