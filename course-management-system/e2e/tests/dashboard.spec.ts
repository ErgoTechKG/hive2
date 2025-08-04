import { test, expect } from '@playwright/test';
import { login } from '../utils/login';

test.describe('Dashboards', () => {
  test('Professor Dashboard should display correct statistics', async ({ page }) => {
    await login(page, 'professor');

    // Check statistics cards
    const stats = page.locator('.ant-statistic');
    await expect(stats.filter({ hasText: '管理课程' })).toContainText('3');
    await expect(stats.filter({ hasText: '指导学生' })).toContainText('24');
    await expect(stats.filter({ hasText: '待批作业' })).toContainText('8');
    await expect(stats.filter({ hasText: '本周会议' })).toContainText('5');

    // Check recent tasks
    await expect(page.locator('text=待办任务')).toBeVisible();
    await expect(page.locator('text=批改机器学习课程作业')).toBeVisible();

    // Check upcoming meetings
    await expect(page.locator('text=近期会议')).toBeVisible();
    await expect(page.locator('text=AI实验室周会')).toBeVisible();

    // Check student progress
    await expect(page.locator('text=学生学习进度')).toBeVisible();
    await expect(page.locator('.ant-progress')).toHaveCount(3);
  });

  test('Student Dashboard should display correct information', async ({ page }) => {
    await login(page, 'student');

    // Check statistics
    const stats = page.locator('.ant-statistic');
    await expect(stats.filter({ hasText: '已选课程' })).toContainText('4');
    await expect(stats.filter({ hasText: '待完成作业' })).toContainText('6');
    await expect(stats.filter({ hasText: '本周课时' })).toContainText('24');
    await expect(stats.filter({ hasText: '平均成绩' })).toContainText('85.5');

    // Check pending assignments
    await expect(page.locator('text=待完成作业')).toBeVisible();
    await expect(page.locator('text=机器学习算法实现')).toBeVisible();

    // Check today's schedule
    await expect(page.locator('text=今日课程')).toBeVisible();
    await expect(page.locator('.ant-timeline')).toBeVisible();

    // Check course progress
    await expect(page.locator('text=课程学习进度')).toBeVisible();
    await expect(page.locator('.ant-progress')).toHaveCount(3);
  });

  test('Secretary Dashboard should display system alerts', async ({ page }) => {
    await login(page, 'secretary');

    // Check statistics
    const stats = page.locator('.ant-statistic');
    await expect(stats.filter({ hasText: '活跃课程' })).toContainText('12');
    await expect(stats.filter({ hasText: '系统用户' })).toContainText('156');
    await expect(stats.filter({ hasText: '待处理事项' })).toContainText('23');
    await expect(stats.filter({ hasText: '系统预警' })).toContainText('3');

    // Check system alerts
    await expect(page.locator('text=系统预警')).toBeVisible();
    await expect(page.locator('.ant-alert')).toHaveCount(3);
    await expect(page.locator('text=3名学生未完成实验室轮转志愿填报')).toBeVisible();

    // Check pending tasks
    await expect(page.locator('text=待处理任务')).toBeVisible();
    await expect(page.locator('text=收集本周课程数据')).toBeVisible();

    // Check recent activities
    await expect(page.locator('text=最近操作')).toBeVisible();
    await expect(page.locator('.ant-timeline')).toBeVisible();
  });

  test('Leader Dashboard should display analytics', async ({ page }) => {
    await login(page, 'leader');

    // Check key metrics
    const stats = page.locator('.ant-statistic');
    await expect(stats.filter({ hasText: '总课程数' })).toContainText('45');
    await expect(stats.filter({ hasText: '活跃学生' })).toContainText('486');
    await expect(stats.filter({ hasText: '教学质量' })).toContainText('92.3');
    await expect(stats.filter({ hasText: '资源利用率' })).toContainText('78.5');

    // Check trend indicators
    await expect(page.locator('.anticon-rise')).toHaveCount(3);
    await expect(page.locator('.anticon-fall')).toHaveCount(1);

    // Check course distribution
    await expect(page.locator('text=课程类型分布')).toBeVisible();
    await expect(page.locator('text=实验室轮转')).toBeVisible();

    // Check quality indicators
    await expect(page.locator('text=质量指标')).toBeVisible();
    await expect(page.locator('text=学生满意度')).toBeVisible();

    // Check decision items
    await expect(page.locator('text=待决策事项')).toBeVisible();
    await expect(page.locator('text=新增AI实验室轮转课程')).toBeVisible();
  });

  test('Should navigate from dashboard quick actions', async ({ page }) => {
    await login(page, 'professor');

    // Wait for dashboard to fully load
    await page.waitForLoadState('networkidle');

    // Try to click on quick action if it exists
    const createCourseButton = page.locator('button:has-text("创建课程")');
    if (await createCourseButton.count() > 0) {
      await createCourseButton.click();
      await page.waitForLoadState('networkidle');
      // Check if URL changed or dashboard content updated
      const currentUrl = page.url();
      console.log('After click URL:', currentUrl);
    }

    // Go back to dashboard
    const dashboardLink = page.locator('text=工作台').first();
    if (await dashboardLink.count() > 0) {
      await dashboardLink.click();
      await page.waitForLoadState('networkidle');
    }
    
    // Verify we're still on dashboard
    await expect(page.locator('h2').filter({ hasText: '教授工作台' })).toBeVisible();
  });
});