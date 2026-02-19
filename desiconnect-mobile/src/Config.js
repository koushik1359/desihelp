import { Platform } from "react-native";
import Constants from "expo-constants";

// 10.0.2.2 is the special alias to your host loopback interface (localhost)
// on the Android emulator.
const ENV = {
    dev: {
        apiUrl: "https://api.desihelp.online/api/",
        imgUrl: "https://desihelp.online",
    },
    prod: {
        apiUrl: "https://api.desihelp.online/api/",
        imgUrl: "https://desihelp.online",
    },
};

const getEnvVars = (env = Constants.expoConfig.releaseChannel) => {
    // 🌟 Always use Production API for now as per user request
    return ENV.prod;
};

const envVars = getEnvVars();
console.log("📱 Mobile Config Loaded:", Constants.expoConfig.releaseChannel);
console.log("🔗 API URL:", envVars.apiUrl);

export default envVars;
