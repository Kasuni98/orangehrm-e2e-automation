import { type Locator, type Page } from '@playwright/test';

export class RecruitmentCandidatesPage {
  constructor(private readonly page: Page) {}

  async openCandidateList(): Promise<void> {
    await this.page.getByRole('link', { name: 'Recruitment', exact: true }).click();
    await this.page.getByRole('link', { name: 'Candidates', exact: true }).click();
    await this.page.getByRole('heading', { name: 'Candidates', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async openAddCandidate(): Promise<void> {
    await this.page.locator('button').filter({ hasText: 'Add' }).click();
    await this.page.getByRole('heading', { name: 'Add Candidate', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async createCandidate(firstName: string, lastName: string, email: string): Promise<void> {
    await this.page.getByPlaceholder('First Name').fill(firstName);
    await this.page.getByPlaceholder('Last Name').fill(lastName);
    await this.page.getByPlaceholder('Type here').first().fill(email);
    await this.page.getByRole('button', { name: 'Save', exact: true }).click();
    await this.page.getByText('Successfully Saved', { exact: true }).waitFor({ state: 'visible' });
  }

  async searchCandidate(firstName: string): Promise<void> {
    const filterToggle = this.page.locator('.oxd-table-filter-header button');
    const filterIconClass = await filterToggle.locator('i').getAttribute('class');
    const candidateNameFilter = this.page
      .locator('.oxd-table-filter')
      .getByPlaceholder('Type for hints...')
      .first();

    if (filterIconClass?.includes('caret-down') || !(await candidateNameFilter.isVisible())) {
      await filterToggle.click();
    }

    await candidateNameFilter.waitFor({ state: 'visible' });
    await candidateNameFilter.fill(firstName);
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
  }

  candidateRow(firstName: string): Locator {
    return this.page.getByRole('row').filter({ hasText: firstName });
  }

  async deleteCandidateFromRow(row: Locator): Promise<void> {
    await row.getByRole('button').last().click();
    await this.page.getByRole('button', { name: /Yes, Delete/ }).click();
  }
}
