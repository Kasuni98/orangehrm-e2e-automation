import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { RecruitmentCandidatesPage } from '../../pages/RecruitmentCandidatesPage';

test.describe('Recruitment candidate record lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(90_000);

  test('creates, edits, and deletes only the candidate created by this test @mutating', async ({
    authenticatedPage,
  }) => {
    const candidatesPage = new RecruitmentCandidatesPage(authenticatedPage);
    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 12);
    const firstName = `QAC${uniqueId.slice(0, 7)}`;
    const originalLastName = `Temp${uniqueId.slice(7)}`;
    const updatedLastName = `Edit${uniqueId.slice(7)}`;
    const email = `orangehrm-e2e-${uniqueId}@example.invalid`;
    let candidateCreated = false;

    try {
      await candidatesPage.openCandidateList();
      await candidatesPage.openAddCandidate();
      await candidatesPage.createCandidate(firstName, originalLastName, email);
      candidateCreated = true;

      await candidatesPage.openCandidateList();
      await candidatesPage.searchCandidate(firstName);
      const candidateRow = candidatesPage.candidateRow(firstName);
      await expect(candidateRow).toHaveCount(1);
      await candidateRow.getByRole('button').first().click();

      const editToggle = authenticatedPage.getByRole('checkbox', { name: 'Edit', exact: true });
      await editToggle.check();
      const lastNameField = authenticatedPage.getByPlaceholder('Last Name');
      await expect(lastNameField).toBeEnabled();
      await lastNameField.fill(updatedLastName);
      await authenticatedPage.getByRole('button', { name: 'Save', exact: true }).click();
      await expect(lastNameField).toHaveValue(updatedLastName);
    } finally {
      if (candidateCreated) {
        await candidatesPage.openCandidateList();
        await candidatesPage.searchCandidate(firstName);
        const candidateRow = candidatesPage.candidateRow(firstName);
        const rowCount = await candidateRow.count();

        if (rowCount > 1) {
          throw new Error(`Expected at most one temporary candidate named ${firstName}, found ${rowCount}.`);
        }

        if (rowCount === 1) {
          await candidatesPage.deleteCandidateFromRow(candidateRow);
          await expect(candidateRow).toHaveCount(0);
        }
      }
    }
  });
});
