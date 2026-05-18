# VWO Login Test Plan

## Overview
This test plan covers the VWO login page at `https://app.vwo.com/#/login`.
It includes functional, validation, UI, security, edge case, and error handling scenarios to verify login behavior and user experience.

## Assumptions
- The test environment is accessible from the test network.
- No valid credentials are stored in the browser before the test begins.
- The login page is the landing page for the VWO application.
- If a valid login test is included, the tester must provide a separate valid account with explicit permission.

## Test Cases

### 1. Page Load and UI Verification
1. Navigate to `https://app.vwo.com/#/login`.
   - Expected: Login page loads successfully.
   - Expected: Username/email field is visible.
   - Expected: Password field is visible.
   - Expected: Submit/login button is visible and enabled.
   - Expected: Any relevant branding, links, or helper text appears.
2. Verify accessibility and labels.
   - Expected: Input fields have correct labels or accessible names.
   - Expected: Keyboard focus order is logical.
   - Expected: Form fields can be reached and activated with keyboard only.

### 2. Valid Login Flow
1. Enter a valid username/email.
2. Enter a valid password.
3. Click the submit/login button.
   - Expected: User is authenticated and redirected to the VWO dashboard or home page.
   - Expected: No login error is displayed.
   - Expected: Session or authentication token is created.

### 3. Invalid Credentials
1. Enter an invalid username/email and invalid password.
   - Expected: Login is rejected.
   - Expected: An error message is displayed.
   - Expected: Error message is user-friendly and indicates invalid credentials.
2. Enter a valid username/email and invalid password.
   - Expected: Login is rejected.
   - Expected: Error message is displayed.
3. Enter an invalid username/email and valid password.
   - Expected: Login is rejected.
   - Expected: Error message is displayed.

### 4. Empty Field Validation
1. Leave username/email blank and enter a password.
   - Expected: Login is rejected.
   - Expected: A required field validation message appears for the username/email field.
2. Leave password blank and enter a username/email.
   - Expected: Login is rejected.
   - Expected: A required field validation message appears for the password field.
3. Leave both fields blank and click submit.
   - Expected: Login is rejected.
   - Expected: Required field validation messages are displayed for both fields.

### 5. Invalid Input Format
1. Enter a malformed email in the username/email field (if the field expects an email address).
   - Expected: The application either accepts the value and rejects on login OR shows an inline format validation error.
2. Enter extremely long input into the username/email and password fields.
   - Expected: The application either truncates input or handles it gracefully without crashing.
   - Expected: Login is rejected with an error if the values are not valid.
3. Enter special characters or whitespace only values.
   - Expected: Validation prevents login or rejects invalid values with clear messaging.

### 6. Password Field Behavior
1. Verify the password field hides entered characters by default.
   - Expected: Password characters are masked.
2. If a password visibility toggle is available, toggle it.
   - Expected: Password text becomes visible when toggled on.
   - Expected: Password text is masked again when toggled off.
3. Verify paste behavior into the password field.
   - Expected: Pasted password is accepted and masked.

### 7. Login Button and Form Submission
1. Verify the login button is disabled or enabled correctly.
   - Expected: Button is enabled when required input fields contain values.
   - Expected: Button may be disabled if required values are missing, if applicable.
2. Submit the form using Enter key while focused in the password field.
   - Expected: Form submits and behaves like clicking the login button.
3. Submit the form using Enter key while focused in the username/email field.
   - Expected: Form submits if the page supports form submission via Enter.

### 8. Error Message Behavior
1. Trigger an authentication error and verify messaging.
   - Expected: A clear message is shown for invalid credentials.
   - Expected: The message is visible without requiring page refresh.
2. Verify that the error message disappears or updates correctly after making new input.
   - Expected: The error is cleared or updated when the user changes input values.
3. Verify no sensitive information is exposed in the error message.
   - Expected: The message should not reveal whether the username or password was correct.

### 9. Forgot Password and Help Links
1. Verify the "Forgot password" link exists (if present).
   - Expected: The link is visible and clickable.
   - Expected: Clicking the link navigates to the password recovery flow.
2. Verify any help/documentation links are present and functional.
   - Expected: Links open the correct support or documentation pages.

### 10. Session and Security Behavior
1. Attempt to login with invalid credentials repeatedly (5-6 times) using the same username/email.
   - Expected: The application rejects each invalid attempt.
   - Expected: After repeated failures, the application may display a rate limit or temporary lockout message.
   - Expected: The account should not be silently authenticated after repeated invalid attempts.
2. Verify login is blocked after repeated invalid attempts, if the application enforces rate limiting.
   - Expected: The application either continues to reject invalid attempts or shows a temporary lockout message.
3. Verify that authentication cookies are not created when login fails.
   - Expected: No session cookies or auth tokens should be issued after invalid login.
4. Verify secure communication.
   - Expected: The login page loads over HTTPS and credentials are submitted via HTTPS.

### 11. Browser and Environment Variations
1. Test the login page in different supported browsers and viewport sizes.
   - Expected: The login page renders correctly and the form functions on desktop and mobile viewports.
2. Test with JavaScript disabled, if feasible.
   - Expected: The page either degrades gracefully or indicates JS is required for login.

### 12. Additional Edge Cases
1. Refresh the login page after entering credentials but before submitting.
   - Expected: The page reloads and clears the entered values.
2. Navigate away from the login page and return.
   - Expected: The page still loads correctly.
3. Verify handling of URL anchor and query parameters.
   - Expected: URL `https://app.vwo.com/#/login` opens the login page without errors.

## Test Case Matrix
| Scenario | Input | Expected Result |
|---|---|---|
| Valid login | Valid username/email + valid password | Successful authentication and redirect |
| Invalid credentials | Invalid username/email + invalid password | Authentication error shown |
| Invalid password | Valid username/email + invalid password | Authentication error shown |
| Invalid username | Invalid username/email + valid password | Authentication error shown |
| Empty username | Blank username/email + valid password | Required field validation |
| Empty password | Valid username/email + blank password | Required field validation |
| Empty both | Blank fields | Required field validation for both |
| Invalid format | Malformed username/email | Validation or rejection |
| Long input | Very long values | Graceful handling or rejection |
| Repeated invalid attempts | Invalid credentials entered 5-6 times | Rate limit or temporary lockout behavior is handled gracefully |
| Forgot password | Click recovery link | Recovery flow opens |

## Reporting
For each failed case, capture:
- actual error text shown
- current URL after failure
- browser and viewport details
- steps to reproduce
- any unexpected console or network errors
