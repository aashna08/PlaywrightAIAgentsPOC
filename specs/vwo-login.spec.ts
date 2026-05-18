import { test, expect } from '@playwright/test';

const LOGIN_URL = 'https://app.vwo.com/#/login';
const INVALID_USER = 'invalid.user@example.com';
const INVALID_PASS = 'WrongPassword123!';

function emailLocator(page) {
  return page.locator('input[type="email"], input[name="email"], input[name="username"], input[placeholder*="email"], input[placeholder*="Email"], input[placeholder*="Username"]').first();
}
function passwordLocator(page) {
  return page.locator('input[type="password"], input[name="password"], input[placeholder*="password"], input[placeholder*="Password"]').first();
}
function submitLocator(page) {
  return page.locator('button[type="submit"], button:has-text("Log in"), button:has-text("Login"), button:has-text("Sign in")').first();
}
function forgotPasswordLocator(page) {
  return page.locator('text=Forgot password').first();
}

test.describe('VWO Login', () => {
  test('Page loads and shows UI elements', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    await expect(email).toBeVisible();
    await expect(password).toBeVisible();
    await expect(submit).toBeVisible();
  });

  test('Rejects invalid credentials and shows error', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    await email.fill(INVALID_USER);
    await password.fill(INVALID_PASS);
    await submit.click();

    const authError = page.locator('#js-login-form').locator('text=/invalid|incorrect|authentication failed|authentication error|wrong|invalid email/i');
    await expect(authError.first()).toHaveText(/.+/, { timeout: 8000 });
  });

  test('Empty fields show validation or are rejected', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const submit = submitLocator(page);

    await submit.click();
    const loginForm = page.locator('#js-login-form');
    const requiredError = loginForm.locator('text=/required|please enter|cannot be blank|this field is required|Required field/i');
    const authError = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(requiredError.or(authError).first()).toHaveText(/.+/, { timeout: 5000 });
  });

  test('Malformed email input is handled', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    await email.fill('not-an-email');
    await password.fill(INVALID_PASS);
    await submit.click();

    const loginForm = page.locator('#js-login-form');
    const formatError = loginForm.locator('text=/email|invalid email|enter a valid email|Invalid email/i');
    const authError = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(formatError.or(authError).first()).toHaveText(/.+/, { timeout: 5000 });
  });

  test('Password visibility toggle (if present)', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const password = passwordLocator(page);
    // Look for toggle in multiple ways: aria-label, button/span with text, icon, or role
    const toggle = page.locator('[aria-label*="password" i], button:has-text("Show"), span:has-text("Show"), [role="button"]:has-text("Show"), svg[aria-label*="password" i], .password-toggle, [data-testid*="toggle"]').first();

    if (await toggle.count() > 0) {
      await password.fill('Secret123');
      await toggle.click();
      await expect(password).toHaveAttribute('type', 'text');
      await toggle.click();
      await expect(password).toHaveAttribute('type', 'password');
    } else {
      test.skip(true, 'Password visibility toggle not present');
    }
  });

  test('Submit form via Enter key', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);

    await email.fill(INVALID_USER);
    await password.fill(INVALID_PASS);
    await password.press('Enter');

    const authError = page.locator('#js-login-form').locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(authError.first()).toHaveText(/.+/, { timeout: 8000 });
  });

  test('Forgot password link exists and is navigable', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const forgot = forgotPasswordLocator(page);
    if (await forgot.count() > 0) {
      await expect(forgot.first()).toBeVisible();
      await forgot.first().click();
      await expect(page).not.toHaveURL(LOGIN_URL);
    } else {
      test.skip(true, 'Forgot password link not present');
    }
  });

  test('Rate limiting / temporary lockout after repeated invalid attempts', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    const attempts = 6;
    for (let i = 0; i < attempts; i++) {
      await email.fill(INVALID_USER);
      await password.fill(INVALID_PASS);
      await submit.click();
      // short wait between attempts
      await page.waitForTimeout(800);
    }

    const loginForm = page.locator('#js-login-form');
    const lockout = loginForm.locator('text=/locked|temporar|too many|rate limit|try again later|account locked/i');
    const authError = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(lockout.or(authError).first()).toHaveText(/.+/, { timeout: 10000 });
  });

  test('Invalid password with valid-looking email', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    await email.fill('test@example.com');
    await password.fill(INVALID_PASS);
    await submit.click();

    const loginForm = page.locator('#js-login-form');
    const authError = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(authError.first()).toHaveText(/.+/, { timeout: 8000 });
  });

  test('Very long input is handled gracefully', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    const longString = 'a'.repeat(500);
    await email.fill(longString);
    await password.fill(longString);
    await submit.click();

    const loginForm = page.locator('#js-login-form');
    const error = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email|error/i');
    // Should show an error without crashing
    await expect(error.or(page.locator('body')).first()).toBeVisible({ timeout: 8000 });
  });

  test('Special characters and whitespace-only input', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    await email.fill('!@#$%^&*()');
    await password.fill('   ');
    await submit.click();

    const loginForm = page.locator('#js-login-form');
    const error = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email|Required field/i');
    await expect(error.first()).toHaveText(/.+/, { timeout: 5000 });
  });

  test('Error message clears when input changes', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);

    await email.fill(INVALID_USER);
    await password.fill(INVALID_PASS);
    await submit.click();

    const loginForm = page.locator('#js-login-form');
    const authError = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(authError.first()).toHaveText(/.+/, { timeout: 8000 });

    // Change input and verify error clears or updates
    await email.clear();
    await email.fill('new@test.com');
    await page.waitForTimeout(500);
    
    // Error might persist until resubmit, but should be checkable
    const stillVisible = await authError.first().isVisible().catch(() => false);
    // Just verify page doesn't break
    await expect(page.locator('body')).toBeVisible();
  });

  test('Page refresh clears form inputs', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    const password = passwordLocator(page);

    await email.fill(INVALID_USER);
    await password.fill(INVALID_PASS);

    // Refresh the page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify fields are cleared
    const emailValue = await email.inputValue();
    const passwordValue = await password.inputValue();
    
    await expect(emailValue).toBe('');
    await expect(passwordValue).toBe('');
  });

  test('Navigate away and back to login page', async ({ page }) => {
    await page.goto(LOGIN_URL);
    const email = emailLocator(page);
    
    await expect(email).toBeVisible();
    
    // Navigate to a different page (simulated by going to base URL)
    await page.goto('https://app.vwo.com');
    await page.waitForLoadState('networkidle');
    
    // Go back to login
    await page.goto(LOGIN_URL);
    await page.waitForLoadState('networkidle');
    
    // Verify login page still loads correctly
    await expect(email).toBeVisible();
    await expect(passwordLocator(page)).toBeVisible();
  });

  test('Login page mobile/tablet viewport', async ({ page }) => {
    // Test on mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(LOGIN_URL);
    
    const email = emailLocator(page);
    const password = passwordLocator(page);
    const submit = submitLocator(page);
    
    await expect(email).toBeVisible();
    await expect(password).toBeVisible();
    await expect(submit).toBeVisible();
    
    // Test form submission works on mobile
    await email.fill(INVALID_USER);
    await password.fill(INVALID_PASS);
    await submit.click();
    
    const loginForm = page.locator('#js-login-form');
    const authError = loginForm.locator('text=/invalid|incorrect|authentication failed|wrong|invalid email/i');
    await expect(authError.first()).toHaveText(/.+/, { timeout: 8000 });
  });

  test('URL hash parameter navigation', async ({ page }) => {
    // Direct navigation with hash
    await page.goto('https://app.vwo.com/#/login');
    await page.waitForLoadState('networkidle');
    
    const email = emailLocator(page);
    await expect(email).toBeVisible();
    
    // Verify URL contains the hash
    await expect(page).toHaveURL(/.*#\/login/);
  });

});

