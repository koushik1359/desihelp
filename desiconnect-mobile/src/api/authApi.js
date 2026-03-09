import axiosInstance from "./axiosInstance";
import * as SecureStore from "expo-secure-store";

// Login User
export const loginUser = async (email, password) => {
    try {
        const response = await axiosInstance.post("/login", { email, password });
        if (response.data.token) {
            await SecureStore.setItemAsync("jwtToken", response.data.token);
            await SecureStore.setItemAsync("user", JSON.stringify(response.data.user));
        }
        return response.data;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

// Register User
export const registerUser = async (userData) => {
    try {
        console.log("📤 Registering user:", userData);
        const response = await axiosInstance.post("/register", userData);
        console.log("✅ Registration success:", response.data);
        return response.data;
    } catch (error) {
        console.error("❌ Registration Error:", error.message);
        console.error("🔍 Error Details:", error.response?.data);
        throw error.response?.data || error.message;
    }
};

// Logout User
export const logoutUser = async () => {
    await SecureStore.deleteItemAsync("jwtToken");
    await SecureStore.deleteItemAsync("user");
};

// Get Current User (from API or Local Storage)
export const getCurrentUser = async () => {
    try {
        // TEMPORARY DEBUG VISUAL FOR BLUESTACKS/ANDROID 11
        // Create a 3 second timeout flag
        let isHanging = true;

        // This will pop up if SecureStore never resolves
        setTimeout(() => {
            if (isHanging) {
                // Must import Alert if not already done, wait, Alert isn't imported here
                // We'll return a special mock user or log since we can't easily alert from API layer without importing react-native
                console.warn("🚨 DEBUG ALERT: SecureStore is hanging indefinitely!");
            }
        }, 3000);

        const userStr = await Promise.race([
            SecureStore.getItemAsync("user"),
            new Promise((_, reject) => setTimeout(() => reject(new Error("SecureStore Hang Timeout")), 3500))
        ]);

        isHanging = false; // It resolved, clear the flag.

        if (!userStr) return null;

        const user = JSON.parse(userStr);
        // Ensure user actually has an ID and isn't just an empty object
        if (user && user.id) {
            return user;
        } else {
            // Invalid data stored, clean it up
            await SecureStore.deleteItemAsync("user");
            await SecureStore.deleteItemAsync("jwtToken");
            return null;
        }
    } catch (error) {
        console.warn("🚨 SecureStore Error Caught:", error);
        return { isDebugHangError: true, error: error.message }; // Special return to trigger alert in HomeScreen
    }
};
