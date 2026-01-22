# KudiPeak Mobile App (React Native)

KudiPeak Mobile is the cross-platform mobile client for the KudiPeak fintech wallet platform.
It is built with React Native and Expo, and designed to support secure, fast, and intuitive
wallet operations including transfers, requests, linked banks, and user profile management.

The application communicates with the KudiPeak Backend API and shares core domain logic
and UI patterns with the KudiPeak Web client.

---

## 🚀 Features

### 🔐 Authentication & User Session

- User registration, login, and logout
- JWT-based authentication via Axios
- Protected routes and session persistence
- PIN-based verification for sensitive actions

### 🏦 Wallet & Transactions

- Wallet balance overview
- Send and request money
- Transaction history with filtering
- Recent recipients handling

### 📱 Navigation & UI

- Modern, mobile-first UI built with React Native
- Stack and tab navigation using React Navigation
- Core screens including:
  - Dashboard
  - Profile
  - Linked Banks
  - Settings
  - Notifications
  - Devices
  - Appearance
  - Support / Help

### 👤 Profile & Security

- User profile management
- Cashtag / handle configuration
- Linked devices screen
- Notification preferences
- Light / dark mode UI support

### 💳 Linked Banks

- Linked bank accounts management
- Cash-out and wallet funding UI flows
- Architecture ready for Paystack / Flutterwave integration

---

## 🏗️ Tech Stack

| Area        | Technology                                    |
| ----------- | --------------------------------------------- |
| Framework   | React Native                                  |
| Platform    | Android / iOS                                 |
| Navigation  | React Navigation                              |
| HTTP Client | Axios                                         |
| Animations  | React Native Reanimated / default transitions |
| Icons       | Ionicons / React Native Vector Icons          |
| State       | React Hooks / local state                     |
| API Layer   | Modular service-based API abstraction         |

---

## 📁 Project Structure

```text
kudipeak-mobile/
│
├── App.js
├── navigation/
│   └── RootNavigator.js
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
│   └── notifications.js
│
├── theme/
├── assets/
├── .env.example
└── README.md
```
