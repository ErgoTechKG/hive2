import { test, expect } from '@playwright/test';
import { login } from '../utils/login';

test.describe('Theme System', () => {
  test('should apply professor theme (blue)', async ({ page }) => {
    await login(page, 'professor');
    
    // Check primary color is professor blue
    const primaryButton = page.locator('.ant-btn-primary').first();
    await expect(primaryButton).toHaveCSS('background-color', 'rgb(26, 115, 232)');
  });

  test('should apply student theme (green)', async ({ page }) => {
    await login(page, 'student');
    
    // Check primary elements have student green color
    const stats = page.locator('.ant-statistic').first();
    const icon = stats.locator('svg').first();
    await expect(icon).toHaveCSS('color', 'rgb(76, 175, 80)');
  });

  test('should apply secretary theme (purple)', async ({ page }) => {
    await login(page, 'secretary');
    
    // Check for secretary purple in statistics
    const stats = page.locator('.ant-statistic').first();
    const icon = stats.locator('svg').first();
    await expect(icon).toHaveCSS('color', 'rgb(124, 77, 255)');
  });

  test('should apply leader theme (orange)', async ({ page }) => {
    await login(page, 'leader');
    
    // Check for leader orange in statistics
    const stats = page.locator('.ant-statistic').first();
    const icon = stats.locator('svg').first();
    await expect(icon).toHaveCSS('color', 'rgb(255, 152, 0)');
  });

  test('should maintain consistent border radius', async ({ page }) => {
    await login(page, 'professor');
    
    // Check card border radius
    const card = page.locator('.ant-card').first();
    await expect(card).toHaveCSS('border-radius', '8px');
  });
});