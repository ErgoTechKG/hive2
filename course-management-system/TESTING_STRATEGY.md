# Testing Strategy - Course Management System

## Overview

This document outlines the comprehensive testing strategy implemented for the Course Management System, addressing the test failures and establishing a robust testing foundation.

## Test Architecture

### 1. Test Pyramid Structure

```
         /\
        /E2E\      <- End-to-End (Playwright)
       /------\
      /Integr. \   <- Integration Tests
     /----------\
    /   Unit     \ <- Unit Tests (Vitest)
   /--------------\
```

### 2. Testing Stack

- **Unit Tests**: Vitest + React Testing Library
- **Integration Tests**: Vitest + MSW (Mock Service Worker)
- **E2E Tests**: Playwright
- **Coverage**: Vitest Coverage (@vitest/coverage-v8)

## Issues Identified and Fixed

### 1. E2E Test Failures

#### Problem: Generic Selectors
- **Issue**: Tests used `page.locator('h2')` which matched multiple elements
- **Solution**: Implemented specific selectors using `.filter({ hasText: '...' })`

#### Problem: Race Conditions
- **Issue**: Tests didn't wait for proper page load and navigation
- **Solution**: Added proper wait strategies:
  - `page.waitForLoadState('networkidle')`
  - `page.waitForURL()` with timeouts
  - Added wait for success messages

#### Problem: Login Utility Issues
- **Issue**: Login utility didn't handle async operations properly
- **Solution**: Enhanced with proper timeouts and wait conditions

### 2. Test Infrastructure Setup

#### Unit Test Configuration
- **Framework**: Vitest with jsdom environment
- **Location**: `src/__tests__/`
- **Coverage**: 80% lines, 75% branches minimum
- **Setup**: Proper mocks for localStorage, matchMedia, etc.

#### E2E Test Configuration
- **Framework**: Playwright
- **Location**: `e2e/tests/`
- **Browsers**: Chrome, Firefox, Safari, Mobile
- **Strategy**: Page Object Model with utility functions

## Test Structure

### Unit Tests

```typescript
// Example: AuthService Unit Test
describe('AuthService', () => {
  it('should login successfully with valid credentials', async () => {
    const credentials = { username: 'professor_demo', password: 'demo123' };
    const result = await authService.login(credentials);
    
    expect(result.user.role).toBe('professor');
    expect(result.token).toBeDefined();
  });
});
```

### E2E Tests

```typescript
// Example: Fixed Auth E2E Test
test('should login successfully as professor', async ({ page }) => {
  await login(page, 'professor');
  await page.waitForLoadState('networkidle');
  
  // Use specific selectors to avoid strict mode violations
  await expect(page.locator('h2').filter({ hasText: '教授工作台' })).toBeVisible();
});
```

## Testing Commands

### Unit Tests
```bash
npm run test:unit              # Run unit tests
npm run test:unit:ui           # Run with UI
npm run test:unit:coverage     # Run with coverage report
```

### E2E Tests
```bash
npm test                       # Run E2E tests
npm run test:ui                # Run E2E with UI
npm run test:debug             # Debug mode
```

### Combined
```bash
npm run test:all               # Run both unit and E2E tests
```

## Test Coverage Requirements

### Minimum Coverage Thresholds
- **Lines**: 80%
- **Functions**: 80%
- **Branches**: 75%
- **Statements**: 80%

### Coverage Areas
1. **Authentication**: Login, logout, token validation
2. **Role-based Access**: Permission checks for all user roles
3. **Navigation**: Route protection and redirects
4. **UI Components**: Critical user interactions
5. **Error Handling**: Network failures, validation errors

## Test Data and Fixtures

### Demo Users
- **Professor**: `professor_demo` / `demo123`
- **Student**: `student_demo` / `demo123`
- **Secretary**: `secretary_demo` / `demo123`
- **Leader**: `leader_demo` / `demo123`

### Test Utilities
- **Login Helper**: Handles authentication flow for E2E tests
- **Mock Services**: Simulates API responses for unit tests
- **Page Objects**: Encapsulates page interactions

## Best Practices Implemented

### 1. Test Isolation
- Each test is independent
- Proper cleanup after each test
- No shared state between tests

### 2. Robust Selectors
- Use semantic selectors when possible
- Avoid brittle CSS selectors
- Implement data-testid attributes for critical elements

### 3. Wait Strategies
- Wait for network idle before assertions
- Use explicit waits for dynamic content
- Handle loading states properly

### 4. Error Handling
- Test both success and error scenarios
- Verify error messages and recovery flows
- Handle network timeouts and failures

### 5. Cross-browser Testing
- Test on Chrome, Firefox, Safari
- Include mobile viewport testing
- Responsive design validation

## Resolved Issues Summary

✅ **Fixed E2E Test Selectors**: Replaced generic `h2` selectors with specific filtered selectors
✅ **Enhanced Login Utility**: Added proper async handling and wait conditions
✅ **Improved Test Stability**: Added network idle waits and proper timeouts
✅ **Unit Test Infrastructure**: Set up Vitest with React Testing Library
✅ **Coverage Configuration**: Established minimum coverage thresholds
✅ **Test Separation**: Configured separate commands for unit and E2E tests

## Future Improvements

### 1. Integration Tests
- API endpoint testing with MSW
- Redux store integration tests
- Database interaction testing

### 2. Performance Tests
- Page load time validation
- Memory usage monitoring
- Bundle size verification

### 3. Accessibility Tests
- Screen reader compatibility
- Keyboard navigation
- Color contrast validation

### 4. Visual Regression Tests
- Screenshot comparison
- Cross-browser visual consistency
- Mobile layout verification

## Monitoring and Maintenance

### 1. Test Execution
- Run tests on every commit
- Monitor test execution time
- Track flaky test patterns

### 2. Coverage Monitoring
- Track coverage trends
- Identify uncovered code paths
- Set up coverage reporting in CI/CD

### 3. Test Data Management
- Keep test users synchronized
- Update mock data regularly
- Maintain test environment consistency

## Conclusion

The testing strategy has been significantly improved with:
- **Stable E2E tests** using robust selectors and proper wait strategies
- **Comprehensive unit test infrastructure** with coverage requirements
- **Clear separation** between different test types
- **Documented best practices** for future development

All critical authentication flows and user role scenarios are now properly tested, providing confidence in the application's reliability and maintainability.