import { Platform } from "react-native";
import Constants from "expo-constants";

// 10.0.2.2 is the special alias to your host loopback interface (localhost)
// on the Android emulator.
const ENV = {
    dev: {
        apiUrl: "http://<DYNAMIC_IP>:4000/api", // NOTE: This is overridden by getEnvVars() below
        imgUrl: "http://<DYNAMIC_IP>:4000",
    },
    prod: {
        // TODO: REPLACE WITH YOUR ACTUAL PRODUCTION SERVER URL BEFORE BUILDING
        apiUrl: "https://your-production-api.com/api",
        imgUrl: "https://your-production-api.com",
    },
};

const getEnvVars = (env = Constants.expoConfig.releaseChannel) => {
    // Logic to determine env (simplified for now)
    if (env === undefined || env === null || env.indexOf("cardinal") !== -1) {
        // 🌟 DYNAMIC IP DETECTION (Works for LAN & Emulators)
        const debuggerHost = Constants.expoConfig.hostUri;
        const localhost = debuggerHost ? debuggerHost.split(":")[0] : "localhost";

        // Use dynamically detected IP instead of hardcoded one
        return {
            apiUrl: `http://${localhost}:4000/api`,
            imgUrl: `http://${localhost}:4000`,
        };
    }
    return ENV.prod;
};

const envVars = getEnvVars();
console.log("📱 Mobile Config Loaded:", Constants.expoConfig.releaseChannel);
console.log("🔗 API URL:", envVars.apiUrl);

export default envVars;
