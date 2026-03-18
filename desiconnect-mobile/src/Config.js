import { Platform } from "react-native";
import Constants from "expo-constants";

// 10.0.2.2 is the special alias to your host loopback interface (localhost)
// on the Android emulator.
// 10.0.2.2 = Android emulator alias for host localhost
// 10.0.0.69 = LAN IP for Expo Go on a physical device (same WiFi)
const LOCAL_IP = Platform.OS === "android" ? "10.0.2.2" : "10.0.0.69";

const ENV = {
    dev: {
        apiUrl: `http://${LOCAL_IP}:4000/api/`,
        imgUrl: `http://${LOCAL_IP}:4000`,
        privacyUrl: "https://desihelp.online/privacy",
        termsUrl: "https://desihelp.online/terms",
    },
    prod: {
        apiUrl: "https://api.desihelp.online/api/",
        imgUrl: "https://desihelp.online",
        privacyUrl: "https://desihelp.online/privacy",
        termsUrl: "https://desihelp.online/terms",
    },
};

const getEnvVars = (env = Constants.expoConfig.releaseChannel) => {
    // ✅ Production server is up — always use prod
    return ENV.prod;
};

const envVars = getEnvVars();
console.log("📱 Mobile Config Loaded:", Constants.expoConfig.releaseChannel);
console.log("🔗 API URL:", envVars.apiUrl);

export default envVars;
