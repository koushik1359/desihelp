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
        const userStr = await SecureStore.getItemAsync("user");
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
        return null;
    }
};
