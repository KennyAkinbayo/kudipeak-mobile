📱 TapPay Mock Screens List (Cash App–Style)
1️⃣ Splash Screen

Displays TapPay logo on dark background (#0A0A0A).

Quick 1–2 sec intro animation before moving to login or dashboard.

Checks if a valid JWT token exists:

If yes → Dashboard

If no → Login

2️⃣ Login Screen

Fields: Email / Password

Button: Sign In

Link: “Don’t have an account? Sign Up”

On success → Dashboard

On failure → shows error toast (red #E53935)

3️⃣ Signup Screen

Fields: Full Name, Email, Password, Confirm Password

Button: Create Account

Link: “Already have an account? Login”

On success → Dashboard

4️⃣ Dashboard (Home Screen)

Cash App-style main screen with:

Wallet Balance Card (₦ amount)

Buttons: Fund Wallet • Send Money • History

Recent Transactions List (5–10 latest)

Bottom Tabs visible (Home · Transactions · Notifications · Profile)

5️⃣ Fund Wallet Screen

Amount input field + dropdown for funding method

Buttons for quick amounts (₦ 1000 · ₦ 5000 · ₦ 10 000)

Integration with Paystack / Flutterwave SDK (later)

Success modal: “Wallet Funded Successfully ✅”

6️⃣ Send Money Screen

Recipient input (email / phone / username)

Amount input

“Add Note (optional)”

Send button → shows confirmation modal

After sending → redirect to Transactions

7️⃣ Transactions Screen

List of past transactions (with status icons)

Pull-to-refresh

Filters: All · Sent · Received · Failed

Each row → opens Transaction Detail Modal (showing amount, ref ID, date, status, recipient)

8️⃣ Notifications Screen

Alerts for transfers, funding, or failed transactions

“Mark All As Read” option

Uses green icon badges for unread notifications

9️⃣ Profile Screen

User photo / avatar

Name, Email, Phone

Buttons: Edit Profile, Linked Banks, Security (PIN), Logout

10️⃣ Settings Modal (optional later)

Toggle Dark Mode (on/off)

App version info

“Contact Support” button
