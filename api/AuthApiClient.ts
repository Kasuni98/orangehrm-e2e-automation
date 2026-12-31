import { type APIRequestContext, type APIResponse } from '@playwright/test';

export class AuthApiClient {
  constructor(private readonly request: APIRequestContext) {}

  getLoginPage(): Promise<APIResponse> {
    return this.request.get('/web/index.php/auth/login');
  }
}
