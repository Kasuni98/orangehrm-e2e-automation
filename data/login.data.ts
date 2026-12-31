export const loginTestData = {
  validCredentials: {
    username: process.env.ORANGEHRM_USERNAME ?? 'Admin',
    password: process.env.ORANGEHRM_PASSWORD ?? 'admin123',
  },
  invalidCredentials: {
    username: 'invalid-user',
    password: 'invalid-password',
  },
};

export const loginViewports = [
  { name: 'mobile', viewport: { width: 375, height: 812 } },
  { name: 'tablet', viewport: { width: 768, height: 1024 } },
  { name: 'desktop', viewport: { width: 1365, height: 768 } },
] as const;
