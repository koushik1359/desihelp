import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert, Dimensions, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';
import { getAdDetails } from "../api/adApi";
import { getCurrentUser } from "../api/authApi";
import ENV from "../Config";

const { width } = Dimensions.get('window');

const AdDetailsScreen = ({ route, navigation }) => {
    const { adId } = route.params;
    const [ad, setAd] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSlide, setActiveSlide] = useState(0);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        const checkAuthAndFetchData = async () => {
            try {
                const user = await getCurrentUser();
                if (!user) {
                    Alert.alert("Login Required", "Please log in to view ad details.", [
                        { text: "OK", onPress: () => navigation.replace("Login") }
                    ]);
                    return;
                }
                setCurrentUser(user);
                await fetchAdData();
            } catch (error) {
                console.error("Auth check failed:", error);
                navigation.goBack();
            }
        };

        checkAuthAndFetchData();
    }, []);

    const fetchAdData = async () => {
        try {
            const data = await getAdDetails(adId);
            setAd(data);
        } catch (error) {
            Alert.alert("Error", "Failed to load ad details");
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const openDialer = () => {
        if (ad?.contact_phone) {
            Linking.openURL(`tel:${ad.contact_phone}`);
        } else {
            Alert.alert("Info", "No phone number available");
        }
    };

    const openEmail = () => {
        if (ad?.contact_email) {
            Linking.openURL(`mailto:${ad.contact_email}`);
        } else {
            Alert.alert("Info", "No email available");
        }
    };

    const handleReportAd = () => {
        Alert.alert(
            "Report Ad",
            "Why are you reporting this ad?",
            [
                { text: "Inappropriate Content", onPress: () => submitReport("Inappropriate Content") },
                { text: "Spam / Scam", onPress: () => submitReport("Spam / Scam") },
                { text: "Illegal Item", onPress: () => submitReport("Illegal Item") },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    const submitReport = (reason) => {
        // This will be connected to the new backend endpoint later
        Alert.alert("Report Received", "Thank you. Our moderators will review this ad (Draft Mode).");
        console.log(`Reporting ad ${adId} for: ${reason}`);
    };

    const handleBlockUser = () => {
        Alert.alert(
            "Block User?",
            `Are you sure you want to block ${ad.user_name || 'this seller'}? You will no longer see their ads.`,
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Block", 
                    style: "destructive", 
                    onPress: () => {
                        Alert.alert("User Blocked", "You will no longer see ads from this user (Refresh required).");
                        console.log(`Blocking user ${ad.user_id}`);
                        // Logic to add to local/remote blocklist would go here
                    } 
                }
            ]
        );
    };

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    if (!ad) return null;

    // Header Images
    const images = ad.images || [];

    // Parse Location
    let locationText = "Location N/A";
    let parsedLocation = null;
    try {
        if (ad.location) {
            const locObj = typeof ad.location === 'string' ? JSON.parse(ad.location) : ad.location;
            locationText = locObj.address || "Location N/A";
            parsedLocation = locObj;
        }
    } catch (e) { }

    // Parse Attributes (fields)
    let attributes = {};
    try {
        let f = ad.fields;
        if (f) {
            // Parse if string
            if (typeof f === 'string') {
                try { f = JSON.parse(f); } catch (e) { }
            }
            // Double check: if it is STILL a string (double encoded), parse again
            if (typeof f === 'string') {
                try { f = JSON.parse(f); } catch (e) { }
            }

            if (typeof f === 'object' && f !== null) {
                attributes = f;
            }
        }
    } catch (e) {
        console.warn("Error parsing fields", e);
    }

    return (
        <View className="flex-1 bg-white">
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

                {/* Image Carousel */}
                <View className="relative h-72 bg-gray-100">
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={({ nativeEvent }) => {
                            const slide = Math.ceil(nativeEvent.contentOffset.x / nativeEvent.layoutMeasurement.width);
                            if (slide !== activeSlide) setActiveSlide(slide);
                        }}
                        scrollEventThrottle={16}
                    >
                        {images.length > 0 ? (
                            images.map((img, index) => (
                                <Image
                                    key={index}
                                    source={{ uri: img.startsWith('http') ? img : `${ENV.imgUrl}${img.startsWith('/') ? '' : '/'}${img}` }}
                                    style={{ width: width, height: 288 }} // 288 = h-72
                                    resizeMode="cover"
                                />
                            ))
                        ) : (
                            <View style={{ width: width, height: 288 }} className="items-center justify-center">
                                <Ionicons name="image-outline" size={64} color="#9ca3af" />
                                <Text className="text-gray-400 mt-2">No Images</Text>
                            </View>
                        )}
                    </ScrollView>

                    {/* Back Button */}
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        className="absolute top-12 left-4 bg-white/80 p-2 rounded-full shadow-sm"
                    >
                        <Ionicons name="arrow-back" size={24} color="black" />
                    </TouchableOpacity>

                    {/* Report Button */}
                    <TouchableOpacity
                        onPress={handleReportAd}
                        className="absolute top-12 right-4 bg-white/80 p-2 rounded-full shadow-sm"
                    >
                        <Ionicons name="flag-outline" size={24} color="#ef4444" />
                    </TouchableOpacity>

                    {/* Pagination Dots */}
                    {images.length > 1 && (
                        <View className="absolute bottom-4 flex-row justify-center w-full space-x-2">
                            {images.map((_, i) => (
                                <View
                                    key={i}
                                    className={`w-2 h-2 rounded-full ${i === activeSlide ? 'bg-white' : 'bg-white/50'}`}
                                />
                            ))}
                        </View>
                    )}
                </View>

                {/* Content */}
                <View className="p-5">
                    {/* Header Info */}
                    <View className="flex-row justify-between items-start">
                        <View className="flex-1 mr-2">
                            <Text className="text-2xl font-bold text-gray-900">{ad.title}</Text>
                            <TouchableOpacity
                                disabled={!((ad.latitude && ad.longitude) || (parsedLocation?.lat && parsedLocation?.lng) || (parsedLocation?.latitude && parsedLocation?.longitude))}
                                onPress={() => {
                                    const lat = ad.latitude || parsedLocation?.lat || parsedLocation?.latitude;
                                    const lng = ad.longitude || parsedLocation?.lng || parsedLocation?.longitude;
                                    if (lat && lng) {
                                        Linking.openURL(`https://www.google.com/maps?q=${lat},${lng}`);
                                    }
                                }}
                                className="flex-row items-center mt-1"
                            >
                                <Ionicons name="location-outline" size={16} color="#4b5563" />
                                <Text className={`ml-1 text-sm ${((ad.latitude && ad.longitude) || (parsedLocation?.lat && parsedLocation?.lng) || (parsedLocation?.latitude && parsedLocation?.longitude)) ? 'text-blue-600 font-semibold underline' : 'text-gray-500'}`}>
                                    {locationText} {((ad.latitude && ad.longitude) || (parsedLocation?.lat && parsedLocation?.lng) || (parsedLocation?.latitude && parsedLocation?.longitude)) ? "(View Map)" : ""}
                                </Text>
                            </TouchableOpacity>
                        </View>
                        <Text className="text-xl font-bold text-orange-600">
                            {ad.price ? `$${ad.price}` : "N/A"}
                        </Text>
                    </View>

                    {/* Date */}
                    <Text className="text-gray-400 text-xs mt-2">
                        Posted on {new Date(ad.created_at).toLocaleDateString()}
                    </Text>

                    {/* Divider */}
                    <View className="h-[1px] bg-gray-100 my-4" />

                    {/* Description */}
                    <Text className="text-lg font-bold text-gray-800 mb-2">Description</Text>
                    <Text className="text-gray-600 leading-6">
                        {ad.description || "No description provided."}
                    </Text>

                    {/* Attributes/Fields (Dynamic) */}
                    {Object.keys(attributes).length > 0 && (
                        <View className="mt-6">
                            <Text className="text-lg font-bold text-gray-800 mb-3">Details</Text>
                            <View className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                {Object.entries(attributes).map(([key, value]) => {
                                    // Check if value is a location object
                                    let displayValue = String(value);
                                    let isLocation = false;
                                    let locData = null;

                                    if (typeof value === 'object' && value !== null) {
                                        if (value.address || (value.lat && value.lng)) {
                                            displayValue = value.address || `Lat: ${value.lat}, Lng: ${value.lng}`;
                                            isLocation = true;
                                            locData = value;
                                        } else {
                                            displayValue = JSON.stringify(value);
                                        }
                                    }

                                    return (
                                        <View key={key} className="flex-row justify-between py-2 border-b border-gray-200 last:border-0 flex-wrap">
                                            <Text className="text-gray-500 capitalize mr-4 w-[35%]">{key.replace(/_/g, ' ')}</Text>
                                            <View className="flex-1 items-end">
                                                <Text className="text-gray-900 font-semibold text-right">{displayValue}</Text>
                                                {isLocation && (locData?.lat && locData?.lng) && (
                                                    <TouchableOpacity
                                                        onPress={() => Linking.openURL(`https://www.google.com/maps?q=${locData.lat},${locData.lng}`)}
                                                        className="mt-1 bg-blue-50 px-2 py-1 rounded border border-blue-100"
                                                    >
                                                        <Text className="text-blue-600 text-xs font-bold">View Map</Text>
                                                    </TouchableOpacity>
                                                )}
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {/* Seller Info */}
                    <View className="mt-6 bg-orange-50 p-4 rounded-xl flex-row items-center justify-between">
                        <View className="flex-row items-center">
                            <View className="w-12 h-12 bg-orange-200 rounded-full items-center justify-center">
                                <Text className="text-orange-700 font-bold text-lg">
                                    {ad.user_name ? ad.user_name.split(' ').map(n => n.charAt(0)).join('').substring(0, 2).toUpperCase() : "U"}
                                </Text>
                            </View>
                            <View className="ml-3">
                                <Text className="text-gray-900 font-bold text-base">
                                    {ad.user_name || "Unknown Seller"}
                                </Text>
                                <Text className="text-gray-500 text-sm">Seller</Text>
                            </View>
                        </View>
                        
                        {/* Block Button */}
                        {currentUser?.id !== ad.user_id && (
                            <TouchableOpacity 
                                onPress={handleBlockUser}
                                className="bg-white px-3 py-2 rounded-lg border border-red-100 flex-row items-center"
                            >
                                <Ionicons name="ban-outline" size={16} color="#ef4444" />
                                <Text className="text-red-500 text-xs font-bold ml-1">Block</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    <View className="h-20" />
                </View>
            </ScrollView>

            {/* Bottom Action Bar */}
            <SafeAreaView edges={['bottom']} className="bg-white border-t border-gray-100 p-4 shadow-lg">
                <View className="flex-row gap-2">
                    {/* Call Button */}
                    <TouchableOpacity
                        onPress={openDialer}
                        className="flex-1 bg-green-600 py-3 rounded-xl items-center justify-center"
                    >
                        <Ionicons name="call-outline" size={20} color="white" />
                        <Text className="text-white font-bold text-xs mt-1">Call</Text>
                    </TouchableOpacity>

                    {/* Map Button (Only if location exists) */}
                    {((ad.latitude && ad.longitude) || (parsedLocation?.lat && parsedLocation?.lng) || (parsedLocation?.latitude && parsedLocation?.longitude)) && (
                        <TouchableOpacity
                            onPress={() => {
                                const lat = ad.latitude || parsedLocation?.lat || parsedLocation?.latitude;
                                const lng = ad.longitude || parsedLocation?.lng || parsedLocation?.longitude;
                                Linking.openURL(`https://www.google.com/maps?q=${lat},${lng}`);
                            }}
                            className="flex-1 bg-blue-600 py-3 rounded-xl items-center justify-center"
                        >
                            <Ionicons name="map-outline" size={20} color="white" />
                            <Text className="text-white font-bold text-xs mt-1">Map</Text>
                        </TouchableOpacity>
                    )}

                    {/* Email Button */}
                    <TouchableOpacity
                        onPress={openEmail}
                        className="flex-1 bg-gray-100 py-3 rounded-xl items-center justify-center"
                    >
                        <Ionicons name="mail-outline" size={20} color="black" />
                        <Text className="text-gray-900 font-bold text-xs mt-1">Email</Text>
                    </TouchableOpacity>

                    {/* Chat Button */}
                    <TouchableOpacity
                        onPress={() => {
                            if (!currentUser) {
                                Alert.alert("Login Required", "Please login to chat with the seller.");
                                return;
                            }
                            if (currentUser.id === ad.user_id) {
                                Alert.alert("Info", "You can't chat with yourself!");
                                return;
                            }
                            navigation.navigate("Chat", {
                                adId: ad.id,
                                receiverId: ad.user_id,
                                adTitle: ad.title,
                                receiverName: ad.user_name || "Seller",
                            });
                        }}
                        className="flex-1 bg-orange-600 py-3 rounded-xl items-center justify-center"
                    >
                        <Ionicons name="chatbubble-outline" size={20} color="white" />
                        <Text className="text-white font-bold text-xs mt-1">Chat</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </View>
    );
};

export default AdDetailsScreen;
