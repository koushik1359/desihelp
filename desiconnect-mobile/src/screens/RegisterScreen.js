import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { registerUser } from "../api/authApi";
import ENV from "../Config";

const RegisterScreen = ({ navigation }) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }

        setLoading(true);
        try {
            await registerUser({ name, email, password });
            Alert.alert("Success", "Account created! Please login.");
            navigation.navigate("Login");
        } catch (error) {
            Alert.alert("Registration Failed", error.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 justify-center px-6 bg-white">
            <Text className="text-3xl font-bold text-orange-600 mb-8 text-center">Create Account</Text>

            <View className="space-y-4">
                <View>
                    <Text className="text-gray-600 mb-1">Full Name</Text>
                    <TextInput
                        className="w-full border border-gray-300 rounded-lg p-3 text-lg text-black bg-white"
                        placeholder="John Doe"
                        placeholderTextColor="#9CA3AF"
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View className="mt-4">
                    <Text className="text-gray-600 mb-1">Email</Text>
                    <TextInput
                        className="w-full border border-gray-300 rounded-lg p-3 text-lg text-black bg-white"
                        placeholder="Enter your email"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                    />
                </View>

                <View className="mt-4">
                    <Text className="text-gray-600 mb-1">Password</Text>
                    <TextInput
                        className="w-full border border-gray-300 rounded-lg p-3 text-lg text-black bg-white"
                        placeholder="Create a password"
                        placeholderTextColor="#9CA3AF"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />
                </View>

                <TouchableOpacity
                    onPress={handleRegister}
                    disabled={loading}
                    className={`w-full py-4 rounded-lg mt-6 ${loading ? "bg-orange-300" : "bg-orange-600"}`}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white text-center font-bold text-lg">Sign Up</Text>
                    )}
                </TouchableOpacity>

                {/* Privacy Policy Notice */}
                <Text className="text-gray-500 text-xs text-center mt-4 px-4 line-height-16">
                    By signing up, you agree to our{" "}
                    <Text className="text-orange-600 font-bold underline" onPress={() => Linking.openURL(ENV.termsUrl)}>Terms of Service</Text>
                    {" "}and{" "}
                    <Text className="text-orange-600 font-bold underline" onPress={() => Linking.openURL(ENV.privacyUrl)}>Privacy Policy</Text>.
                </Text>

                <TouchableOpacity onPress={() => navigation.navigate("Login")} className="mt-4">
                    <Text className="text-center text-gray-600">
                        Already have an account? <Text className="text-orange-600 font-bold">Login</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default RegisterScreen;
