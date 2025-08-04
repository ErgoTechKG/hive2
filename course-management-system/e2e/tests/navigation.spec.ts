import { test, expect } from '@playwright/test';
import { login } from '../utils/login';

test.describe('Navigation', () => {
  test.describe('Professor Navigation', () => {
    test.beforeEach(async ({ page }) => {
      await login(page, 'professor');
    });

    test('should navigate to all professor pages', async ({ page }) => {
      // Course Management
      await page.click('text=课程管理');
      await expect(page).toHaveURL('/professor/courses');
      await expect(page.locator('h2')).toContainText('课程管理');

      // Student Management
      await page.click('text=学生管理');
      await expect(page).toHaveURL('/professor/students');
      await expect(page.locator('h2')).toContainText('学生管理');

      // Task Management
      await page.click('text=任务管理');
      await expect(page).toHaveURL('/professor/tasks');
      await expect(page.locator('h2')).toContainText('任务管理');

      // Resource Management
      await page.click('text=资源管理');
      await expect(page).toHaveURL('/professor/resources');
      await expect(page.locator('h2')).toContainText('资源管理');
    });

    test('should show professor-specific navigation items', async ({ page }) => {
      const sideMenu = page.locator('.ant-menu');
      
      await expect(sideMenu).toContainText('工作台');
      await expect(sideMenu).toContainText('课程管理');
      await expect(sideMenu).toContainText('学生管理');
      await expect(sideMenu).toContainText('任务管理');
      await expect(sideMenu).toContainText('资源管理');
      
      // Should not show other role items
      await expect(sideMenu).not.toContainText('课程中心');
      await expect(sideMenu).not.toContainText('数据管理');
      await expect(sideMenu).not.toContainText('领导仪表板');
    });
  });

  test.describe('Student Navigation', () => {
    test.beforeEach(async ({ page }) => {
      await login(page, 'student');
    });

    test('should navigate to all student pages', async ({ page }) => {
      // Enrolled Courses
      await page.click('text=课程中心');
      await expect(page).toHaveURL('/student/courses/enrolled');
      await expect(page.locator('h2')).toContainText('已选课程');

      // Assignments
      await page.click('text=作业管理');
      await expect(page).toHaveURL('/student/assignments');
      await expect(page.locator('h2')).toContainText('作业管理');

      // Attendance
      await page.click('text=考勤管理');
      await expect(page).toHaveURL('/student/attendance');
      await expect(page.locator('h2')).toContainText('考勤管理');

      // Profile
      await page.click('text=个人中心');
      await expect(page).toHaveURL('/student/profile');
      await expect(page.locator('h2')).toContainText('个人中心');
    });
  });

  test.describe('Shared Navigation', () => {
    test('should access shared pages from any role', async ({ page }) => {
      await login(page, 'professor');

      // Notifications
      await page.click('text=通知中心');
      await expect(page).toHaveURL('/shared/notifications');
      await expect(page.locator('h2')).toContainText('消息通知');

      // Calendar
      await page.click('text=日程管理');
      await expect(page).toHaveURL('/shared/calendar');
      await expect(page.locator('h2')).toContainText('日程管理');

      // Documents
      await page.click('text=文档中心');
      await expect(page).toHaveURL('/shared/documents');
      await expect(page.locator('h2')).toContainText('文档中心');

      // Help
      await page.click('text=帮助中心');
      await expect(page).toHaveURL('/shared/help');
      await expect(page.locator('h2')).toContainText('帮助中心');
    });
  });

  test('should toggle sidebar', async ({ page }) => {
    await login(page, 'professor');

    const sider = page.locator('.ant-layout-sider');
    const toggleButton = page.locator('button').filter({ has: page.locator('.anticon-menu-fold, .anticon-menu-unfold') });

    // Initial state - expanded
    await expect(sider).toHaveAttribute('style', /width: 240px/);

    // Click to collapse
    await toggleButton.click();
    await expect(sider).toHaveAttribute('style', /width: 80px/);

    // Click to expand
    await toggleButton.click();
    await expect(sider).toHaveAttribute('style', /width: 240px/);
  });
});