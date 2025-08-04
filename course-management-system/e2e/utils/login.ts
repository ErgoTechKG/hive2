import { Page } from '@playwright/test';
import { testUsers } from '../fixtures/users';

export async function login(page: Page, role: keyof typeof testUsers) {
  const user = testUsers[role];
  
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  
  // Fill login form
  await page.fill('input[placeholder="用户名"]', user.username);
  await page.fill('input[placeholder="密码"]', user.password);
  
  // Click submit and wait for navigation
  await page.click('button[type="submit"]');
  
  // Wait for navigation to dashboard with proper timeout
  await page.waitForURL(`**${user.dashboardPath}`, { timeout: 15000 });
  await page.waitForLoadState('networkidle');
  
  // Wait for success message to appear and disappear
  await page.waitForSelector('.ant-message', { state: 'attached', timeout: 5000 }).catch(() => {
    // Message might appear and disappear quickly, ignore if not found
  });
}