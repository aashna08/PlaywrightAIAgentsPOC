# VWO Login Tests

## Login with Invalid Credentials

### Purpose
Verify that VWO rejects login attempts with invalid username/email and password, and displays a clear authentication error.

### Precondition
- User opens a fresh browser session.
- No valid VWO session is active.

### Steps
1. Navigate to `https://app.vwo.com/#/login`.
   - Expected: The VWO login page loads successfully.
   - Expected: Username/email and password fields are visible.
2. Enter an invalid username/email in the username/email input.
   - Expected: The invalid username/email is entered into the field.
3. Enter an invalid password in the password input.
   - Expected: The invalid password is entered into the field.
4. Click the submit/login button.
   - Expected: The login form is submitted.
   - Expected: The page does not proceed to a successful authenticated view.
5. Verify that an authentication error message is displayed.
   - Expected: An error or validation message appears.
   - Expected: The message clearly indicates invalid username or password.

### Success Criteria
- The login page rejects the invalid credentials.
- An error message is shown to the user.
- The credentials are not accepted and no authenticated dashboard is displayed.

### Notes
- Do not use any valid VWO account credentials.
- This test focuses on negative authentication behavior only.
