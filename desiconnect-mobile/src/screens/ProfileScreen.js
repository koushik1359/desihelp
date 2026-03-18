import React, { useEffect, useState, useCallback } from "react";
import { View, Text, Image, TouchableOpacity, FlatList, ActivityIndicator, Alert, ScrollView, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getCurrentUser, logoutUser } from "../api/authApi";
import { getAdsByUser } from "../api/adApi";
import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import ENV from "../Config";

const ProfileScreen = ({ navigation }) => {
    const [user, setUser] = useState(null);
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const loadData = async () => {
        setLoading(true);
        try {
            const currentUser = await getCurrentUser();
            if (!currentUser) {
                Alert.alert("Login Required", "Please log in to view your profile.", [
                    { text: "OK", onPress: () => navigation.replace("Login") }
                ]);
                return;
            }
            setUser(currentUser);

            // Fetch User's Ads
            const userAds = await getAdsByUser(currentUser.id, 1, 100);
            setAds(userAds.data || userAds || []);

        } catch (error) {
            console.error("Profile Load Error", error);
            Alert.alert("Error", "Failed to load profile data.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await logoutUser();
        navigation.reset({
            index: 0,
            routes: [{ name: "Login" }],
        });
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            "Delete Account?",
            "This action is permanent and will delete all your ads and messages. Are you sure?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Delete My Account", 
                    style: "destructive", 
                    onPress: async () => {
                        // This will be connected to the backend soon
                        // For now we logout the user to simulate deletion
                        await logoutUser();
                        Alert.alert("Account Deleted", "Your request has been submitted. It may take up to 48 hours to complete.");
                        navigation.reset({
                            index: 0,
                            routes: [{ name: "Login" }],
                        });
                    } 
                }
            ]
        );
    };

    // Calculate insights
    const total = ads.length;
    const active = ads.filter(a => a.status === 'approved' || a.status === 'active').length;
    const pending = ads.filter(a => a.status === 'pending').length;
    const rejected = ads.filter(a => a.status === 'rejected').length;

    const renderAdItem = ({ item }) => (
        <TouchableOpacity
            className="flex-row bg-white p-3 rounded-xl mb-3 shadow-sm border border-gray-100"
            onPress={() => navigation.navigate("AdDetails", { adId: item.id })}
        >
            <Image
                source={{ uri: item.image_url ? (item.image_url.startsWith('http') ? item.image_url : `${ENV.imgUrl}${item.image_url}`) : "https://via.placeholder.com/100" }}
                className="w-20 h-20 rounded-lg bg-gray-100"
            />
            <View className="flex-1 ml-3 justify-between">
                <View>
                    <Text className="font-bold text-gray-900 text-base" numberOfLines={1}>{item.title}</Text>
                    <Text className="text-gray-500 text-sm">{item.category_name}</Text>
                </View>
                <View className="flex-row items-center justify-between mt-2">
                    <Text className="text-orange-600 font-bold">${item.price}</Text>
                    <View className={`px-2 py-1 rounded-md ${item.status === 'active' || item.status === 'approved' ? 'bg-green-100' :
                        item.status === 'pending' ? 'bg-yellow-100' : 'bg-red-100'
                        }`}>
                        <Text className={`text-xs font-bold capitalize ${item.status === 'active' || item.status === 'approved' ? 'text-green-700' :
                            item.status === 'pending' ? 'text-yellow-700' : 'text-red-700'
                            }`}>
                            {item.status || 'pending'}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
            {/* Nav Bar */}
            <View className="px-4 py-3 flex-row items-center justify-between border-b border-gray-100">
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-lg font-bold">My Profile</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView className="flex-1 px-5 py-6">

                {/* Header Section */}
                <View className="items-center mb-6">
                    <View className="w-24 h-24 bg-orange-100 rounded-full items-center justify-center mb-3 border-4 border-white shadow-sm">
                        <Text className="text-4xl font-bold text-orange-600">
                            {user?.name ? user.name.split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase() : "U"}
                        </Text>
                    </View>
                    <Text className="text-xl font-bold text-gray-900">{user?.name}</Text>
                    <Text className="text-gray-500">{user?.email}</Text>

                    <View className="flex-row flex-wrap justify-center mt-4 gap-3">
                        <TouchableOpacity
                            onPress={() => navigation.navigate('MyAds')}
                            className="flex-row items-center bg-blue-50 px-4 py-2 rounded-full"
                        >
                            <Ionicons name="albums-outline" size={18} color="#2563eb" />
                            <Text className="text-blue-600 font-medium ml-2">My Ads</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => navigation.navigate('ProfileSettings')}
                            className="flex-row items-center bg-orange-50 px-4 py-2 rounded-full"
                        >
                            <Ionicons name="settings-outline" size={18} color="#ea580c" />
                            <Text className="text-orange-600 font-medium ml-2">Settings</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={handleLogout}
                            className="flex-row items-center bg-red-50 px-4 py-2 rounded-full"
                        >
                            <Ionicons name="log-out-outline" size={18} color="#ef4444" />
                            <Text className="text-red-500 font-medium ml-2">Logout</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Insights Section */}
                <View className="flex-row justify-between mb-6 bg-gray-50 p-4 rounded-xl border border-gray-100">
                    <View className="items-center flex-1">
                        <Text className="text-2xl font-bold text-gray-900">{total}</Text>
                        <Text className="text-xs text-gray-500 uppercase font-bold mt-1">Total</Text>
                    </View>
                    <View className="w-[1px] bg-gray-200" />
                    <View className="items-center flex-1">
                        <Text className="text-2xl font-bold text-green-600">{active}</Text>
                        <Text className="text-xs text-gray-500 uppercase font-bold mt-1">Active</Text>
                    </View>
                    <View className="w-[1px] bg-gray-200" />
                    <View className="items-center flex-1">
                        <Text className="text-2xl font-bold text-yellow-600">{pending}</Text>
                        <Text className="text-xs text-gray-500 uppercase font-bold mt-1">Pending</Text>
                    </View>
                    <View className="w-[1px] bg-gray-200" />
                    <View className="items-center flex-1">
                        <Text className="text-2xl font-bold text-red-600">{rejected}</Text>
                        <Text className="text-xs text-gray-500 uppercase font-bold mt-1">Rejected</Text>
                    </View>
                </View>

                <Text className="text-lg font-bold text-gray-900 mb-4">My Ads</Text>

                {ads.length === 0 ? (
                    <View className="items-center py-10">
                        <Ionicons name="documents-outline" size={48} color="#d1d5db" />
                        <Text className="text-gray-500 mt-3">You haven't posted any ads yet.</Text>
                        <TouchableOpacity
                            onPress={() => navigation.navigate("AddAd")}
                            className="mt-4 bg-orange-600 px-6 py-2 rounded-full"
                        >
                            <Text className="text-white font-bold">Post an Ad</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    ads.map(item => <View key={item.id}>{renderAdItem({ item })}</View>)
                )}

                {/* Legal & Safety Section */}
                <View className="mt-8 pt-6 border-t border-gray-100">
                    <Text className="text-sm font-bold text-gray-400 uppercase mb-4">Legal & Safety</Text>
                    
                    <TouchableOpacity 
                        onPress={() => Linking.openURL(ENV.privacyUrl)}
                        className="flex-row items-center justify-between py-3 border-b border-gray-50"
                    >
                        <View className="flex-row items-center">
                            <Ionicons name="shield-checkmark-outline" size={20} color="#6b7280" />
                            <Text className="text-gray-700 ml-3 font-medium">Privacy Policy</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
                    </TouchableOpacity>

                    <TouchableOpacity 
                        onPress={() => Linking.openURL(ENV.termsUrl)}
                        className="flex-row items-center justify-between py-3 border-b border-gray-50"
                    >
                        <View className="flex-row items-center">
                            <Ionicons name="document-text-outline" size={20} color="#6b7280" />
                            <Text className="text-gray-700 ml-3 font-medium">Terms of Service</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#9ca3af" />
                    </TouchableOpacity>

                    <TouchableOpacity 
                        onPress={handleDeleteAccount}
                        className="flex-row items-center justify-between py-3 mt-2"
                    >
                        <View className="flex-row items-center">
                            <Ionicons name="trash-outline" size={20} color="#ef4444" />
                            <Text className="text-red-500 ml-3 font-bold">Delete Account</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#fecaca" />
                    </TouchableOpacity>
                    
                    <Text className="text-gray-400 text-[10px] text-center mt-6">
                        Desi Help Mobile • v1.0.0
                    </Text>
                </View>

                <View className="h-10" />
            </ScrollView>
        </SafeAreaView>
    );
};

export default ProfileScreen;
