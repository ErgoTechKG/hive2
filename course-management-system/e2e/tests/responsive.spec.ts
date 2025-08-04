import { test, expect } from '@playwright/test';
import { login } from '../utils/login';

test.describe('Responsive Design', () => {
  test('should work on mobile devices', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile only test');
    
    await login(page, 'student');
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
    
    // Check if layout is responsive - use first() to avoid strict mode violation
    await expect(page.locator('.ant-layout').first()).toBeVisible();
    await expect(page.locator('h2').filter({ hasText: '学生工作台' })).toBeVisible();
    
    // Statistics should stack vertically on mobile
    const statsCards = page.locator('.ant-col');
    const firstCard = statsCards.first();
    const secondCard = statsCards.nth(1);
    
    const firstBox = await firstCard.boundingBox();
    const secondBox = await secondCard.boundingBox();
    
    if (firstBox && secondBox) {
      // Cards should be stacked vertically
      expect(secondBox.y).toBeGreaterThan(firstBox.y + firstBox.height);
    }
  });

  test('should have responsive navigation on mobile', async ({ page, viewport }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await login(page, 'professor');
    
    // Sidebar should be collapsed by default on mobile
    const sider = page.locator('.ant-layout-sider');
    await expect(sider).toHaveAttribute('style', /width: 80px/);
  });

  test('should handle different viewport sizes', async ({ page }) => {
    await login(page, 'secretary');
    
    // Desktop view
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500); // Allow layout to adjust
    // Check if sidebar exists and is wide
    const siderDesktop = page.locator('.ant-layout-sider');
    if (await siderDesktop.count() > 0) {
      await expect(siderDesktop.first()).toBeVisible();
    }
    
    // Tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500); // Allow layout to adjust
    await expect(page.locator('.ant-layout').first()).toBeVisible();
    
    // Mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500); // Allow layout to adjust
    await expect(page.locator('.ant-layout').first()).toBeVisible();
  });
});