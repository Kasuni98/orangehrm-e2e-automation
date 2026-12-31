import { randomUUID } from 'node:crypto';
import { expect, test } from '../../fixtures/auth.fixture';
import { BuzzPage } from '../../pages/BuzzPage';

test.describe('Buzz post lifecycle', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(60_000);

  test('creates, edits, and deletes only the post created by this test @mutating', async ({
    authenticatedPage,
  }) => {
    const buzzPage = new BuzzPage(authenticatedPage);
    const uniqueId = randomUUID().replace(/-/g, '').slice(0, 12);
    const originalText = `QA E2E post ${uniqueId}`;
    const updatedText = `${originalText} edited`;
    let postCreated = false;

    try {
      await buzzPage.open();
      await buzzPage.createPost(originalText);
      postCreated = true;

      const postCard = buzzPage.postCard(originalText);
      await expect(postCard.first()).toContainText(originalText);

      await buzzPage.editPost(postCard.first(), updatedText);
      await expect(authenticatedPage.getByText(updatedText, { exact: true })).toBeVisible();
    } finally {
      if (postCreated) {
        await buzzPage.open();
        const postCard = buzzPage.postCard(originalText);
        const postCount = await postCard.count();

        if (postCount > 0) {
          const editDialog = authenticatedPage.getByRole('dialog');
          if (await editDialog.isVisible()) {
            await editDialog.getByRole('button', { name: '×' }).click();
          }

          let remainingPosts = await postCard.count();
          while (remainingPosts > 0) {
            await buzzPage.deletePost(postCard.first());
            await expect.poll(() => postCard.count()).toBeLessThan(remainingPosts);
            remainingPosts = await postCard.count();
          }
        }
      }
    }
  });
});
