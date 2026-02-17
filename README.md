# DesiConnect (Pro-Bono Project)

A community classifieds platform connecting the Indian diaspora with local services, simplified for ease of use. This repository contains the source code for the Web Application (Client), Backend Server, and the Mobile Application (React Native).

## Project Structure

- **`/client`**: React.js Web Application (Frontend)
- **`/server`**: Node.js & Express Backend API
- **`/desiconnect-mobile`**: React Native Mobile Application (Expo)

## Prerequisites

- **Node.js** (v16 or higher)
- **MySQL Database**
- **Git**
- **Expo Go App** (on Android/iOS device)

## Setup Instructions

### 1. Database Setup
1.  Install MySQL and create a database named `desi_connect`.
2.  Import the schema from `desi_connect.sql` (located in root or server directory).

### 2. Backend Server Setup
```bash
cd server
npm install
# Create a .env file with your database credentials (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME)
npm start
```
The server will run on `http://localhost:5000` (or your configured PORT).

### 3. Mobile App Setup (Android/iOS)
```bash
cd desiconnect-mobile
npm install
npx expo start
```
- Scan the QR code with the **Expo Go** app on your Android device.
- For iOS, scan with the Camera app (requires Expo Go).
- **Note:** Ensure your phone is on the same Wi-Fi network as your computer, or use `npx expo start --tunnel`.

### 4. Web App Setup (Optional)
```bash
cd client
npm install
npm start
```
Runs on `http://localhost:3000`.

## Features

- **User Authentication**: Login/Register with JWT.
- **Posting Ads**: Post classifieds with images and location.
- **Search & Filter**: Browse ads by category, price, and location.
- **My Ads**: Manage your posted ads (Edit/Delete).
- **Profile**: Update user profile and settings.
- **Chat**: Real-time messaging between buyers and sellers.
- **Admin Dashboard**: (Web only) Manage users and reports.

## Tech Stack

- **Frontend**: React.js, Tailwind CSS
- **Mobile**: React Native, Expo, NativeWind
- **Backend**: Node.js, Express.js
- **Database**: MySQL
