import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { TimeProjectsPage } from '../../pages/TimeProjectsPage';

test.describe('Time project lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(60_000);

  test('creates, edits, and deletes only the project created by this test @mutating', async ({
    authenticatedPage,
  }) => {
    const projectsPage = new TimeProjectsPage(authenticatedPage);
    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 12);
    const originalName = `QA E2E Project ${uniqueId}`;
    const updatedName = `${originalName} Edited`;
    let projectCreated = false;

    try {
      await projectsPage.openProjects();
      await projectsPage.openAddProject();
      projectCreated = true;
      await projectsPage.createProject(originalName);

      await projectsPage.editProject(updatedName);
      await projectsPage.openProjects();
      await expect(projectsPage.projectRow(updatedName)).toHaveCount(1);
    } finally {
      if (projectCreated) {
        await projectsPage.openProjects();
        for (const projectName of [originalName, updatedName]) {
          const projectRow = projectsPage.projectRow(projectName);
          const rowCount = await projectRow.count();

          if (rowCount > 1) {
            throw new Error(
              `Expected at most one test-owned project named ${projectName}, found ${rowCount}.`,
            );
          }

          if (rowCount === 1) {
            await projectsPage.deleteProject(projectRow);
            await expect(projectRow).toHaveCount(0);
          }
        }
      }
    }
  });
});
