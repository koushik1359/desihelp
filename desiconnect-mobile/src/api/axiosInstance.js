import axios from "axios";
import * as SecureStore from "expo-secure-store";
import ENV from "../Config";

console.log("🚀 Axios Base URL:", ENV.apiUrl);

const axiosInstance = axios.create({
    baseURL: ENV.apiUrl,
    timeout: 15000, // 15 seconds timeout
    headers: {
        "Content-Type": "application/json",
    },
});

// Request interceptor to add token
axiosInstance.interceptors.request.use(
    async (config) => {
        try {
            const token = await SecureStore.getItemAsync("jwtToken");

            // Allow public routes without token
            const publicRoutes = ["/login", "/register", "/send-otp", "/verify-otp"];
            const isPublic = publicRoutes.some(route => config.url?.includes(route));

            if (token && !isPublic) {
                config.headers["Authorization"] = `Bearer ${token}`;
            }
        } catch (error) {
            console.error("Error reading token:", error);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default axiosInstance;
