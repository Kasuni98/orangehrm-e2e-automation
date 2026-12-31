import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { ClaimPage } from '../../pages/ClaimPage';

test.describe('Claim request lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(60_000);

  test('creates and cancels only the initiated claim created by this test @mutating', async ({
    authenticatedPage,
  }) => {
    const claimPage = new ClaimPage(authenticatedPage);
    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 12);
    const remarks = `QA E2E claim ${uniqueId}`;
    let claimCreated = false;

    try {
      await claimPage.openSubmitClaim();
      claimCreated = true;
      await claimPage.createClaim('Accommodation', 'Afghanistan Afghani', remarks);
      await expect(authenticatedPage.getByText('Successfully Saved', { exact: true })).toBeVisible();

      await claimPage.openMyClaims();
      const claimRow = claimPage.claimRow(remarks);
      await expect(claimRow).toHaveCount(1);
      await expect(claimRow).toContainText('Initiated');

      await claimPage.cancelInitiatedClaim(claimRow);
      await claimPage.openMyClaims();
      await expect(claimPage.claimRow(remarks)).toContainText('Cancelled');
      claimCreated = false;
    } finally {
      if (claimCreated) {
        await claimPage.openMyClaims();
        const claimRow = claimPage.claimRow(remarks);
        const claimCount = await claimRow.count();

        if (claimCount > 1) {
          throw new Error(`Expected at most one test-owned claim containing ${uniqueId}, found ${claimCount}.`);
        }

        if (claimCount === 1 && (await claimRow.innerText()).includes('Initiated')) {
          await claimPage.cancelInitiatedClaim(claimRow);
          await claimPage.openMyClaims();
          await expect(claimPage.claimRow(remarks)).toContainText('Cancelled');
        }
      }
    }
  });
});
