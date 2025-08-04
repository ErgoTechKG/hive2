import { Page } from '@playwright/test';
import { testUsers } from '../fixtures/users';

export async function login(page: Page, role: keyof typeof testUsers) {
  const user = testUsers[role];
  
  await page.goto('/login');
  await page.fill('input[placeholder="用户名"]', user.username);
  await page.fill('input[placeholder="密码"]', user.password);
  await page.click('button[type="submit"]');
  
  // Wait for navigation to dashboard
  await page.waitForURL(user.dashboardPath);
}