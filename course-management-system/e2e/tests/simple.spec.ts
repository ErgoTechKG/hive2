import { test, expect } from '@playwright/test';

test.describe('Simple Tests', () => {
  test('should load the application', async ({ page }) => {
    await page.goto('/');
    
    // Give the app time to load and potentially redirect
    await page.waitForLoadState('networkidle');
    
    // Check if we're on login or dashboard
    const url = page.url();
    console.log('Current URL:', url);
    
    // Should either be on login or redirect to login
    expect(url).toMatch(/\/(login|$)/);
    
    // Check for app title
    const title = await page.locator('h1, h2').first().textContent();
    console.log('Found title:', title);
  });

  test('login page should have form elements', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    // Check for login form elements
    const usernameInput = page.locator('input').first();
    const passwordInput = page.locator('input[type="password"]');
    const submitButton = page.locator('button[type="submit"]');
    
    await expect(usernameInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
    
    // Check for quick login buttons
    await expect(page.locator('text=教授登录')).toBeVisible();
  });
});