# KudiPeak Mobile

**Mobile-first fintech wallet application built with React Native and Expo.**

KudiPeak is a Cash App-inspired digital wallet platform designed to provide a simple, secure, and intuitive mobile experience for sending, requesting, adding, and cashing out money.

The mobile application is the primary focus of the KudiPeak product and communicates with a privately maintained Node.js/Express backend through REST APIs.

> **Note:** The backend repository is intentionally private. This repository contains the React Native mobile client.

---

## 🚀 Core Features

### 🔐 Authentication & Security

- User registration and login
- Email OTP verification
- Password reset and recovery flows
- JWT-based authenticated sessions
- Protected application routes
- Transaction PIN verification for sensitive financial actions
- Session persistence and logout
- Validation and user-friendly error handling

### 💰 Wallet & Money Movement

- Wallet balance overview
- Send money
- Request money
- Add money
- Cash out
- PIN-protected financial transactions
- Configurable transaction limits
- Recent recipients
- Transaction confirmation and feedback flows

### 📊 Transactions

- Transaction history
- Transaction filtering
- Individual transaction details
- Transfer status and activity tracking

### 🏦 Bank Accounts

- Linked bank account management
- Bank-related funding workflows
- Cash-out flows
- Payment processing through backend services and Paystack integration

### 👤 Profile & Account Management

- User profile management
- Profile photo support
- Cashtag / unique handle configuration
- Account and security settings
- Linked devices
- Notification preferences

### 🔔 Notifications & Preferences

- In-app notification experience
- Notification settings
- Appearance settings
- Light and dark mode support
- Help and support screens

---

## 🛠️ Technology Stack

| Area | Technology |
| --- | --- |
| Mobile Framework | React Native |
| Development Platform | Expo |
| Language | JavaScript |
| Navigation | React Navigation |
| HTTP Client | Axios |
| State & UI Logic | React Hooks |
| Animations | React Native Reanimated |
| Icons | Ionicons / React Native Vector Icons |
| API Architecture | Modular service-based REST API integration |
| Backend | Node.js / Express — private repository |
| Database | PostgreSQL / Prisma — backend |
| Payments | Paystack — backend integration |
| Email / OTP | SendGrid — backend integration |
| Media | Cloudinary |

---

## 🏗️ Architecture

KudiPeak uses a mobile-client/API architecture.

```text
React Native / Expo Mobile App
          │
          │ HTTPS / REST APIs
          ▼
Node.js / Express Backend
          │
          ├── PostgreSQL / Prisma
          ├── Authentication & JWT
          ├── Transaction PIN validation
          ├── Paystack
          ├── SendGrid
          └── Cloudinary
```

The mobile application handles presentation, navigation, user interaction, validation, and API communication while sensitive financial and authentication logic remains on the private backend.

---

## 📁 Project Structure

```text
kudipeak-mobile/
│
├── App.js
│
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
│
├── theme/
│
├── assets/
│
├── .env.example
│
└── README.md
```

---

## ▶️ Getting Started

```bash
git clone https://github.com/KennyAkinbayo/kudipeak-mobile.git
cd kudipeak-mobile
npm install
cp .env.example .env
npx expo start
```

> Full functionality requires the private backend API.

---

<!-- Add screenshots to a "screenshots" folder, then remove this comment wrapper.
## 📸 Screenshots

<p>
  <img src="screenshots/login.png" width="200" alt="Login screen">
  <img src="screenshots/dashboard.png" width="200" alt="Dashboard">
  <img src="screenshots/send-money.png" width="200" alt="Send money">
  <img src="screenshots/history.png" width="200" alt="Transaction history">
</p>
-->

## 🔒 Security Approach

KudiPeak is being developed with financial-application security in mind.

Current protections include:

- JWT-based authentication
- Email OTP verification
- Transaction PIN authorization
- Protected application flows
- Backend request validation
- Transaction limits
- Password hashing and secure authentication handling on the backend
- Sensitive configuration stored outside the source repository

Additional security and production-hardening work continues as the application moves toward release.

---

## 📱 Product Direction

KudiPeak is being developed **mobile first**.

The React Native application is the primary product experience. The goal is to complete and stabilize the mobile wallet before expanding the KudiPeak web application.

The user experience takes inspiration from modern peer-to-peer payment applications such as Cash App while being designed for KudiPeak's own wallet and banking workflows.

---

## 🧑🏾‍💻 My Role

I designed and developed KudiPeak end-to-end, including:

- Product and UX decisions
- React Native mobile development
- Application architecture
- Navigation and reusable UI components
- REST API design and integration
- Node.js / Express backend development
- PostgreSQL / Prisma data modeling
- Authentication and security workflows
- Payment and third-party service integrations
- Testing, debugging, deployment, and ongoing product development

---

## 🚧 Development Status

KudiPeak is currently under active development.

Major wallet, authentication, transaction, profile, security, and account-management workflows have been implemented, with current work focused on completing, testing, and hardening the mobile experience.

---

## 🌐 Project

**KudiPeak:** https://kudipeak.app

**Developer:** Kehinde Akinola  
**GitHub:** https://github.com/KennyAkinbayo  
**LinkedIn:** https://www.linkedin.com/in/kehindeakinola
