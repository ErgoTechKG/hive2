import { test, expect } from '@playwright/test';
import { testUsers } from '../fixtures/users';
import { login } from '../utils/login';

test.describe('Authentication', () => {
  test('should redirect to login page by default', async ({ page }) => {
    await page.goto('/');
    // Wait for redirect
    await page.waitForURL('**/login', { timeout: 10000 });
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('h1')).toContainText('科研实验班课程管理系统');
    await expect(page.locator('h2')).toContainText('用户登录');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[placeholder="用户名"]', 'invalid_user');
    await page.fill('input[placeholder="密码"]', 'wrong_password');
    await page.click('button[type="submit"]');
    
    // Check for error message
    await expect(page.locator('.ant-message')).toContainText('用户名或密码错误');
  });

  test('should login successfully as professor', async ({ page }) => {
    await login(page, 'professor');
    
    // Wait for dashboard to load completely
    await page.waitForLoadState('networkidle');
    
    // Check dashboard elements with more specific selectors
    await expect(page.locator('h2').filter({ hasText: '教授工作台' })).toBeVisible();
    await expect(page.locator('.ant-layout-sider')).toContainText('课程管理系统');
    await expect(page.locator('.ant-avatar')).toContainText('张');
    await expect(page.locator('.ant-space')).toContainText('教授');
  });

  test('should login successfully as student', async ({ page }) => {
    await login(page, 'student');
    
    // Wait for dashboard to load completely
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h2').filter({ hasText: '学生工作台' })).toBeVisible();
    await expect(page.locator('.ant-avatar')).toContainText('李');
    await expect(page.locator('.ant-space')).toContainText('学生');
  });

  test('should login successfully as secretary', async ({ page }) => {
    await login(page, 'secretary');
    
    // Wait for dashboard to load completely
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h2').filter({ hasText: '秘书工作台' })).toBeVisible();
    await expect(page.locator('.ant-avatar')).toContainText('王');
    await expect(page.locator('.ant-space')).toContainText('科研秘书');
  });

  test('should login successfully as leader', async ({ page }) => {
    await login(page, 'leader');
    
    // Wait for dashboard to load completely
    await page.waitForLoadState('networkidle');
    
    await expect(page.locator('h2').filter({ hasText: '领导仪表板' })).toBeVisible();
    await expect(page.locator('.ant-avatar')).toContainText('刘');
    await expect(page.locator('.ant-space')).toContainText('领导');
  });

  test('should logout successfully', async ({ page }) => {
    await login(page, 'professor');
    
    // Click on user dropdown
    await page.click('.ant-avatar');
    
    // Click logout
    await page.click('text=退出登录');
    
    // Should redirect to login
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('.ant-message')).toContainText('已退出登录');
  });

  test('should use quick login buttons', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    // Click professor quick login
    await page.click('button:has-text("教授登录")');
    await page.click('button[type="submit"]');
    
    // Wait for navigation and dashboard load
    await page.waitForURL('**/professor/dashboard', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
    
    await expect(page).toHaveURL(/\/professor\/dashboard$/);
    await expect(page.locator('h2').filter({ hasText: '教授工作台' })).toBeVisible();
  });
});