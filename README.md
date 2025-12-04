# 🟢 TapPay Mobile App (React Native)

A cross-platform mobile client for the **TapPay Fintech Wallet Platform**, built with **React Native**, **Expo**, **React Navigation**, **Axios**, and a clean modular architecture.  
Designed for fast, secure wallet operations including transfers, requests, linked banks, and user profiles.

This app connects directly to the TapPay Backend API and shares UI patterns with the TapPay Web client.

---

## 🚀 Features

### 🔐 Authentication & User Session

- Login & logout flow
- JWT-based authentication via Axios
- Auto-redirect for authenticated users
- Protected screens
- PIN-based security for sensitive actions

### 🏦 Wallet & Money Features

- View wallet balance
- Send money
- Request money
- Transaction history (filtered)
- Recent recipients handling

### 📱 UI & Navigation

- Modern mobile UI with React Native
- Smooth transitions via React Navigation
- Menu screens:
  - Profile
  - Linked Banks
  - Settings
  - Notifications
  - Devices
  - Appearance
  - Support / Help

### 👤 Profile & Security

- Update user information
- View & edit cashtag handle
- Linked Devices screen
- Notification preferences
- Appearance / Light/Dark mode toggle (UI ready)

### 💳 Linked Banks

- Linked bank accounts screen
- Cash-out / funding UI placeholders
- Ready for Paystack/Flutterwave integration

---

## 🏗️ Tech Stack

| Area        | Technology                                    |
| ----------- | --------------------------------------------- |
| Framework   | React Native                                  |
| Navigation  | React Navigation                              |
| HTTP Client | Axios                                         |
| Animations  | React Native Reanimated / default transitions |
| Icons       | Ionicons / React Native Vector Icons          |
| API Layer   | Modular API services                          |
| State       | Local state + hooks                           |
| Platform    | Android / iOS                                 |

---

## 📁 Project Structure

```text
tappay/
│
├── App.js                            # App root
├── navigation/
│   └── RootNavigator.js              # Main app navigation
│
├── screens/
│   ├── DashboardScreen.js
│   ├── LoginScreen.js
│   ├── RegisterScreen.js
│   ├── ProfileScreen.js
│   ├── LinkedBanksScreen.js
│   ├── TransactionHistoryScreen.js
│   ├── SendMoneyScreen.js
│   ├── RequestMoneyScreen.js
│   ├── SettingsScreen.js
│   ├── AppearanceScreen.js
│   ├── AboutScreen.js
│   ├── HelpSupportScreen.js
│   ├── NotificationScreen.js
│   ├── YourDevicesScreen.js
│   └── ...
│
├── services/
│   └── notifications.js              # Notification handlers
│
├── theme/                            # Theme + style configuration
│
├── assets/                           # Images / fonts
├── .env.example                      # Environment variable template
└── README.md
```
