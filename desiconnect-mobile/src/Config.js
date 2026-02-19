import { Platform } from "react-native";
import Constants from "expo-constants";

// 10.0.2.2 is the special alias to your host loopback interface (localhost)
// on the Android emulator.
const ENV = {
    dev: {
        apiUrl: "http://192.168.2.166:4000/api",
        imgUrl: "http://192.168.2.166:4000",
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
        return ENV.dev;
    }
    return ENV.prod;
};

const envVars = getEnvVars();
console.log("📱 Mobile Config Loaded:", Constants.expoConfig.releaseChannel);
console.log("🔗 API URL:", envVars.apiUrl);

export default envVars;
