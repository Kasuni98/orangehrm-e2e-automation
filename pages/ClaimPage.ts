import { type Locator, type Page } from '@playwright/test';

export class ClaimPage {
  constructor(private readonly page: Page) {}

  async openSubmitClaim(): Promise<void> {
    if (!/\/claim\/submitClaim$/.test(this.page.url())) {
      await this.page.getByRole('link', { name: 'Claim', exact: true }).click();
      await this.page.getByRole('link', { name: 'Submit Claim', exact: true }).click();
    }

    await this.page.getByRole('heading', { name: 'Create Claim Request', exact: true }).waitFor({
      state: 'visible',
    });
  }

  async createClaim(eventName: string, currencyName: string, remarks: string): Promise<void> {
    const selects = this.page.locator('.oxd-form .oxd-select-text');
    await selects.nth(0).click();
    await this.page.getByRole('option', { name: eventName, exact: true }).click();
    await selects.nth(1).click();
    await this.page.getByRole('option', { name: currencyName, exact: true }).click();
    await this.page.locator('.oxd-form').locator('textarea').fill(remarks);
    await this.page.getByRole('button', { name: 'Create', exact: true }).click();
  }

  async openMyClaims(): Promise<void> {
    if (!/\/claim\/viewClaim$/.test(this.page.url())) {
      await this.page.getByRole('link', { name: 'My Claims', exact: true }).click();
    }

    await this.page.getByRole('heading', { name: 'My Claims', exact: true }).waitFor({
      state: 'visible',
    });
  }

  claimRow(uniqueRemarks: string): Locator {
    return this.page.getByRole('row').filter({ hasText: uniqueRemarks });
  }

  async openClaimDetails(row: Locator): Promise<void> {
    await row.getByRole('button', { name: 'View Details', exact: true }).click();
    await this.page.locator('.oxd-layout-context').waitFor({ state: 'visible' });
  }

  async cancelInitiatedClaim(row: Locator): Promise<void> {
    await this.openClaimDetails(row);
    await this.page.getByRole('button', { name: 'Cancel', exact: true }).click();
  }
}
