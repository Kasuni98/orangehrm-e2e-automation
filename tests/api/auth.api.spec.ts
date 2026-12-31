import { expect, test } from '@playwright/test';
import { AuthApiClient } from '../../api/AuthApiClient';

test('login page endpoint returns the OrangeHRM auth-page bootstrap', async ({ request }) => {
  const authApi = new AuthApiClient(request);
  const response = await authApi.getLoginPage();

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/html');
  await expect(response.text()).resolves.toContain('<auth-login');
});
