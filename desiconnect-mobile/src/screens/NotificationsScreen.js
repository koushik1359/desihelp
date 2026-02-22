import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getNotifications, markNotificationAsRead, clearAllNotifications } from '../api/notificationApi';
import { getCurrentUser } from '../api/authApi';

const NotificationsScreen = ({ navigation }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const user = await getCurrentUser();
            if (!user) {
                Alert.alert("Login Required", "Please log in to view notifications.", [
                    { text: "OK", onPress: () => navigation.replace("Login") }
                ]);
                return;
            }
            setCurrentUser(user);
            await fetchNotifications(user.id);
        } catch (error) {
            console.error("Failed to load notifications", error);
            setLoading(false);
        }
    };

    const fetchNotifications = async (userId) => {
        try {
            const data = await getNotifications(userId);
            setNotifications(data || []);
        } catch (error) {
            console.error("Error fetching notifications", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        if (currentUser) {
            await fetchNotifications(currentUser.id);
        } else {
            setRefreshing(false);
        }
    };

    const handleNotificationPress = async (item) => {
        try {
            // Mark as read
            if (!item.is_read) {
                await markNotificationAsRead(item.id);
                // Update local state
                setNotifications(prev =>
                    prev.map(n => n.id === item.id ? { ...n, is_read: 1 } : n)
                );
            }

            // Handle navigation based on redirect_url from backend
            // Example redirectUrl: "/ad-details/15" or "/ads/15"
            if (item.redirect_url) {
                // Extract ID
                const parts = item.redirect_url.split('/');
                const id = parts[parts.length - 1]; // Get last part (ID)

                if (item.redirect_url.includes('ad-details') || item.redirect_url.includes('ads')) {
                    navigation.navigate('AdDetails', { adId: id });
                }
            }
        } catch (error) {
            console.error("Error handling notification press", error);
        }
    };

    const handleClearAll = async () => {
        if (!currentUser) return;

        Alert.alert(
            "Clear All",
            "Are you sure you want to delete all notifications?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Clear",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await clearAllNotifications(currentUser.id);
                            setNotifications([]);
                        } catch (error) {
                            Alert.alert("Error", "Failed to clear notifications");
                        }
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            className={`flex-row p-4 border-b border-gray-100 ${!item.is_read ? 'bg-orange-50' : 'bg-white'}`}
            onPress={() => handleNotificationPress(item)}
        >
            <View className={`w-10 h-10 rounded-full justify-center items-center mr-3 ${!item.is_read ? 'bg-orange-100' : 'bg-gray-100'}`}>
                <Ionicons
                    name={item.type === 'ad' ? 'megaphone-outline' : 'notifications-outline'}
                    size={20}
                    color={!item.is_read ? '#ea580c' : '#6b7280'}
                />
            </View>
            <View className="flex-1">
                <View className="flex-row justify-between items-start mb-1">
                    <Text className={`text-sm flex-1 mr-2 ${!item.is_read ? 'font-bold text-gray-900' : 'text-gray-700'}`}>
                        {item.title}
                    </Text>
                    <Text className="text-xs text-gray-400">
                        {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                </View>
                <Text className="text-sm text-gray-600 leading-5" numberOfLines={2}>
                    {item.message}
                </Text>
            </View>
            {!item.is_read && (
                <View className="w-2 h-2 rounded-full bg-orange-600 mt-2 ml-2" />
            )}
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <SafeAreaView className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#ea580c" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
            <View className="px-4 py-3 border-b border-gray-100 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text className="text-lg font-bold text-gray-900">Notifications</Text>
                {notifications.length > 0 && (
                    <TouchableOpacity onPress={handleClearAll}>
                        <Text className="text-red-500 font-medium text-sm">Clear All</Text>
                    </TouchableOpacity>
                )}
                {notifications.length === 0 && <View className="w-6" />}
            </View>

            <FlatList
                data={notifications}
                renderItem={renderItem}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={{ flexGrow: 1 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ea580c']} />
                }
                ListEmptyComponent={
                    <View className="flex-1 justify-center items-center py-20 px-6">
                        <Ionicons name="notifications-off-outline" size={64} color="#e5e7eb" />
                        <Text className="text-gray-900 font-bold text-lg mt-4">No Notifications</Text>
                        <Text className="text-gray-500 text-center mt-2">
                            You're all caught up! We'll let you know when there are updates.
                        </Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

export default NotificationsScreen;
