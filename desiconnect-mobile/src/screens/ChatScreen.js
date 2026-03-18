import React, { useEffect, useState, useRef } from "react";
import {
    View, Text, TextInput, TouchableOpacity, FlatList,
    ActivityIndicator, KeyboardAvoidingView, Platform, Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from '@expo/vector-icons/Ionicons';
import { getCurrentUser } from "../api/authApi";
import { getMessages, sendMessage, markMessagesAsRead } from "../api/messageApi";

const ChatScreen = ({ route, navigation }) => {
    const { adId, receiverId, adTitle, receiverName } = route.params;

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const flatListRef = useRef(null);
    const pollingRef = useRef(null);

    // Load user and initial messages
    useEffect(() => {
        const init = async () => {
            const currentUser = await getCurrentUser();
            if (!currentUser) {
                Alert.alert("Login Required", "You must be logged in to chat.", [
                    { text: "OK", onPress: () => navigation.replace("Login") }
                ]);
                return;
            }
            setUser(currentUser);
            await fetchMessages(currentUser.id);
            setLoading(false);
        };
        init();

        return () => {
            if (pollingRef.current) clearInterval(pollingRef.current);
        };
    }, []);

    // Start polling when user is set
    useEffect(() => {
        if (!user) return;

        // Poll for new messages every 3 seconds
        pollingRef.current = setInterval(() => {
            fetchMessages(user.id);
        }, 3000);

        return () => {
            if (pollingRef.current) clearInterval(pollingRef.current);
        };
    }, [user]);

    const fetchMessages = async (userId) => {
        try {
            const data = await getMessages(userId, receiverId, adId);
            setMessages(
                data.map((m) => ({
                    id: m.id,
                    text: m.message_text,
                    senderId: m.sender_id,
                    receiverId: m.receiver_id,
                    time: new Date(m.sent_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                    }),
                    read: m.is_read,
                }))
            );

            // Mark messages from the other user as read
            await markMessagesAsRead(receiverId, userId, adId);
        } catch (err) {
            // Silent fail for polling
        }
    };

    const handleSend = async () => {
        if (!newMessage.trim() || !user || sending) return;

        const msgText = newMessage.trim();
        setSending(true);

        // Optimistic UI update
        const optimisticMsg = {
            id: Date.now(),
            text: msgText,
            senderId: user.id,
            receiverId: receiverId,
            time: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
            }),
            read: false,
        };
        setMessages((prev) => [...prev, optimisticMsg]);
        setNewMessage("");

        try {
            await sendMessage({
                senderId: user.id,
                receiverId: receiverId,
                adId: adId,
                messageText: msgText,
            });
        } catch (err) {
            Alert.alert("Error", "Failed to send message. Please try again.");
        } finally {
            setSending(false);
        }
    };

    const renderMessage = ({ item }) => {
        const isMine = item.senderId === user?.id;
        return (
            <View className={`mb-2 px-4 ${isMine ? 'items-end' : 'items-start'}`}>
                <View className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${isMine
                    ? 'bg-orange-600 rounded-br-sm'
                    : 'bg-gray-100 rounded-bl-sm'
                    }`}
                >
                    <Text className={`text-base ${isMine ? 'text-white' : 'text-gray-900'}`}>
                        {item.text}
                    </Text>
                    <View className="flex-row items-center justify-end mt-1 gap-1">
                        <Text className={`text-xs ${isMine ? 'text-orange-200' : 'text-gray-400'}`}>
                            {item.time}
                        </Text>
                        {isMine && (
                            <Ionicons
                                name={item.read ? "checkmark-done" : "checkmark"}
                                size={14}
                                color={item.read ? "#93c5fd" : "rgba(255,255,255,0.6)"}
                            />
                        )}
                    </View>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
            {/* Header */}
            <View className="px-4 py-3 border-b border-gray-100 flex-row items-center">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3">
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center mr-3">
                    <Text className="text-orange-600 font-bold text-lg">
                        {(receiverName || "U").split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase()}
                    </Text>
                </View>
                <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-base" numberOfLines={1}>
                        {receiverName || "User"}
                    </Text>
                    <Text className="text-gray-500 text-xs" numberOfLines={1}>
                        {adTitle || "Chat"}
                    </Text>
                </View>
            </View>

            {/* Messages List */}
            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderMessage}
                    contentContainerStyle={{ paddingVertical: 16 }}
                    onContentSizeChange={() =>
                        flatListRef.current?.scrollToEnd({ animated: true })
                    }
                    onLayout={() =>
                        flatListRef.current?.scrollToEnd({ animated: false })
                    }
                    ListEmptyComponent={
                        <View className="flex-1 items-center justify-center py-20">
                            <Ionicons name="chatbubbles-outline" size={48} color="#d1d5db" />
                            <Text className="text-gray-400 mt-3 text-base">Start a conversation ✨</Text>
                        </View>
                    }
                />

                {/* Message Input */}
                <View className="px-4 py-3 border-t border-gray-100 flex-row items-center bg-white">
                    <TextInput
                        className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-base mr-3"
                        placeholder="Type your message..."
                        value={newMessage}
                        onChangeText={setNewMessage}
                        multiline
                        maxLength={500}
                        onSubmitEditing={handleSend}
                    />
                    <TouchableOpacity
                        onPress={handleSend}
                        disabled={!newMessage.trim() || sending}
                        className={`w-10 h-10 rounded-full items-center justify-center ${newMessage.trim() ? 'bg-orange-600' : 'bg-gray-200'
                            }`}
                    >
                        <Ionicons
                            name="send"
                            size={18}
                            color={newMessage.trim() ? "white" : "#9ca3af"}
                        />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ChatScreen;
