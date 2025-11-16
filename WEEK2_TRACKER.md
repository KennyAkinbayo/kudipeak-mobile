Day 2 — What to do (no deep code, just clear actions)

1. Splash screen behavior

Show TapPay logo on dark background for ~2 seconds.

After 2s, check for a mock token (just a temporary boolean for now):

If token exists → go to Main Tabs (Dashboard).

If not → go to Login.

Keep transitions smooth (fade/slide), Cash App–style.

2. Login screen layout (placeholder UI)

Fields: Email, Password.

Primary button: Sign In (use your green).

Link under button: “Don’t have an account? Sign Up”.

Minimal feedback:

If fields are empty → show a small inline message (e.g., “Email required”).

For now, on Sign In, just navigate to Main Tabs (no real API yet).

3. Signup screen layout (placeholder UI)

Fields: Full Name, Email, Password, Confirm Password.

Primary button: Create Account.

Link: “Already have an account? Login”.

Minimal validation: password and confirm must match (show a tiny message if not).

On success (for now) → navigate to Main Tabs.

4. Consistent branding

Background: #0A0A0A.

Primary button & highlights: #00C853.

Text: white for headers, #A0A0A0 for secondary labels.

5. Quick flows to test

App open (no token) → Splash → Login.

From Login → tap link → Signup.

From Signup → Create Account → Tabs.

From Login → Sign In → Tabs.

Use device back gesture/buttons to ensure it feels natural.

Day 2 — Success criteria

Splash shows, then routes correctly based on a mock token.

Login and Signup have clean, minimal layouts (inputs + CTA + link).

Tapping Sign In / Create Account lands in your Main Tabs.

Colors/fonts match your TapPay brand (dark + green).

## 📆 Week 2 — UI & Navigation Tasks

### Day 1 (Done)

- ✅ Navigation setup & placeholder screens created

### Day 2 (In progress)

- Splash Screen → routes to Login
- Login Screen → Sign In → Main Tabs
- Signup Screen → Create Account → Main Tabs
- Use dark background and TapPay green for buttons
