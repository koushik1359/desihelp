# DesiConnect Mobile App

This is the React Native (Expo) mobile application for DesiConnect.

## 🚀 Setup & Run

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Start the app**:
    ```bash
    npx expo start
    ```
    *Use `npx expo start --tunnel` if testing on a physical device over a different network.*

## 📋 Play Store Compliance (Latest Updates)

The following features have been implemented to meet Google Play Store safety and privacy requirements:

- **UGC Safety**: 
    - "Report Ad" functionality in the Ad Details header.
    - "Block User" functionality in the Seller Profile section.
- **Privacy & User Rights**:
    - "Privacy Policy" and "Terms of Service" links on the Registration and Profile screens.
    - "Delete Account" button in User Settings (Profile screen).
- **Security**:
    - TLS/SSL enforcement (cleartext traffic disabled in `app.json`).

## 🛠 Tech Stack

- **Framework**: Expo (React Native)
- **Styling**: Tailwind CSS (NativeWind)
- **Icons**: Ionicons (@expo/vector-icons)
- **Storage**: Expo Secure Store (for JWT)
