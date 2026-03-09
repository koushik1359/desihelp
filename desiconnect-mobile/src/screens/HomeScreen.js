import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, TextInput, ScrollView, Modal, Dimensions } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { getAllCategories } from "../api/categoryApi";
import { getCurrentUser, logoutUser } from "../api/authApi";
import ENV from "../Config";
import Ionicons from '@expo/vector-icons/Ionicons';
import { FontAwesome } from '@expo/vector-icons';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');

// --- CONSTANTS & MOCK DATA ---
const REVIEWS = [
    {
        id: 1,
        name: "Amit Sharma",
        photo: `${ENV.imgUrl}/images/review1.star.jpg`,
        rating: 5,
        review: "Desi Help made finding a roommate so easy! Highly recommend to everyone in Georgia’s Desi community.",
    },
    {
        id: 2,
        name: "Priya Patel",
        photo: `${ENV.imgUrl}/images/review2.star.jpg`,
        rating: 4,
        review: "Posted my ad in minutes! Got quick responses and closed my deal the same day. Excellent platform!",
    },
    {
        id: 3,
        name: "Rahul Mehta",
        photo: `${ENV.imgUrl}/images/review3.start.jpg`,
        rating: 5,
        review: "The best Desi classifieds platform in Georgia — simple, fast, and trusted by the community.",
    },
];

const COLOR_CLASSES = [
    { bg: "bg-blue-50", border: "border-blue-100", iconBg: "#007BFF", shadow: "#007BFF" },
    { bg: "bg-green-50", border: "border-green-100", iconBg: "#28a745", shadow: "#28a745" },
    { bg: "bg-orange-50", border: "border-orange-100", iconBg: "#ff6600", shadow: "#ff6600" },
    { bg: "bg-yellow-50", border: "border-yellow-100", iconBg: "#f5b700", shadow: "#f5b700" },
    { bg: "bg-purple-50", border: "border-purple-100", iconBg: "#8e44ad", shadow: "#8e44ad" },
    { bg: "bg-pink-50", border: "border-pink-100", iconBg: "#e83e8c", shadow: "#e83e8c" },
];

const HomeScreen = ({ navigation }) => {
    const insets = useSafeAreaInsets();
    // --- STATE ---
    const [categories, setCategories] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Hero Search State
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [locationInput, setLocationInput] = useState("");
    const [locationSuggestions, setLocationSuggestions] = useState([]);
    const [showCategoryModal, setShowCategoryModal] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [fetchedCategories, currentUser] = await Promise.all([
                getAllCategories(),
                getCurrentUser(),
            ]);

            // Map colors to categories
            const formattedCats = fetchedCategories.map((cat, index) => ({
                ...cat,
                style: COLOR_CLASSES[index % COLOR_CLASSES.length]
            }));

            setCategories(formattedCats);

            // TEMPORARY DEBUG VISUAL FOR BLUESTACKS/ANDROID 11
            if (currentUser && currentUser.isDebugHangError) {
                Alert.alert(
                    "🚨 Debug: Startup Hang Detected!",
                    "The app couldn't read local storage (SecureStore) after 3.5 seconds. This is a known Android 11 / Bluestacks bug preventing the app from starting!\n\nError: " + currentUser.error,
                    [{ text: "OK" }]
                );
                setUser(null); // Continue loading app as guest
            } else {
                setUser(currentUser);
            }

            // Default first category
            if (formattedCats.length > 0) {
                setSelectedCategory(formattedCats[0]);
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to load data");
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

    const handleUseCurrentLocation = async () => {
        try {
            setLoading(true);
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert("Permission Denied", "Allow location access to find your current city.");
                setLoading(false);
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            let address = await Location.reverseGeocodeAsync({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude
            });

            if (address && address.length > 0) {
                const place = address[0];
                const locationString = `${place.city || place.subregion}, ${place.region}`;
                setLocationInput(locationString);
                setLocationSuggestions([]); // Clear suggestions
            }
        } catch (error) {
            console.error("Location Error:", error);
            Alert.alert("Error", "Could not fetch location.");
        } finally {
            setLoading(false);
        }
    };

    const handleSearchPress = () => {
        navigation.navigate("Search", {
            initialCategory: selectedCategory,
            initialLocation: locationInput
        });
    };

    // --- RENDER HELPERS ---

    const renderHeader = () => (
        <SafeAreaView className="bg-white shadow-sm z-50" edges={['top']}>
            <View className="px-4 py-3 flex-row justify-between items-center border-b border-gray-100 h-16">
                <View className="flex-row items-center gap-2">
                    <Image source={{ uri: `${ENV.imgUrl}/images/logo.png` }} className="w-8 h-8 rounded-full" />
                    <Text className="text-xl font-bold text-gray-900">Desi Help</Text>
                </View>
                <View className="flex-row items-center gap-3">
                    <TouchableOpacity onPress={() => navigation.navigate("Search")} className="p-2">
                        <Ionicons name="search" size={22} color="gray" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => {
                            if (!user) {
                                Alert.alert("Login Required", "Please log in to post an ad.", [
                                    { text: "Cancel", style: "cancel" },
                                    { text: "Login", onPress: () => navigation.navigate("Login") }
                                ]);
                            } else {
                                navigation.navigate("AddAd");
                            }
                        }}
                        className="bg-orange-600 px-3 py-1.5 rounded-full mr-1"
                    >
                        <Text className="text-white font-bold text-xs">Post Ad</Text>
                    </TouchableOpacity>
                    {user ? (
                        <View className="flex-row items-center gap-2">
                            <TouchableOpacity onPress={() => navigation.navigate("Notifications")} className="p-1 rounded-full bg-gray-50 border border-gray-100">
                                <Ionicons name="notifications-outline" size={22} color="#4b5563" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => navigation.navigate("Profile")} className="bg-orange-100 p-1 rounded-full border border-orange-200">
                                <Ionicons name="person" size={20} color="#ea580c" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity onPress={() => navigation.navigate("Login")} className="bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200">
                            <Text className="text-gray-900 font-bold text-xs">Login</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </SafeAreaView>
    );

    const renderHeroSection = () => (
        <View className="relative bg-white pb-8">
            <View className="h-72 bg-gray-900 relative items-center justify-center overflow-hidden">
                <Image
                    source={{ uri: `${ENV.imgUrl}/images/logo.png` }}
                    className="absolute w-full h-full opacity-40"
                    resizeMode="cover"
                />
                <View className="px-6 items-center z-10 w-full">
                    <Text className="text-center text-3xl font-bold text-white leading-tight shadow-md">
                        Looking for fast responses?
                    </Text>
                    <Text className="text-center text-white mt-3 text-lg font-medium shadow-md">
                        Post your ad today on <Text className="text-orange-500 font-bold">Desi Help</Text>
                    </Text>
                    <Text className="text-gray-300 mt-2 text-sm italic">
                        ★ Desi Help trusted classifieds since 2014!
                    </Text>
                </View>
            </View>

            {/* Floating Search Card */}
            <View className="mx-4 -mt-16 bg-white p-5 rounded-xl shadow-xl border border-gray-100 z-20">
                <TouchableOpacity
                    onPress={() => setShowCategoryModal(true)}
                    className="flex-row items-center justify-between border border-gray-200 rounded-lg p-3.5 mb-3 bg-gray-50"
                >
                    <Text className="text-gray-700 font-medium text-base">
                        {selectedCategory ? selectedCategory.category_name : "Select Category"}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="gray" />
                </TouchableOpacity>

                <View className="z-50 mb-4">
                    <View className="flex-row items-center border border-gray-200 rounded-lg p-3.5 bg-gray-50 relative">
                        <Ionicons name="location-outline" size={20} color="#ea580c" className="mr-2" />
                        <TextInput
                            placeholder="Location"
                            className="flex-1 text-gray-900 text-base"
                            value={locationInput}
                            onChangeText={(text) => {
                                setLocationInput(text);
                                if (text.length > 2) {
                                    fetch(`https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(text)}`, {
                                        headers: {
                                            'User-Agent': 'DesiConnectMobile/1.0'
                                        }
                                    })
                                        .then(async res => {
                                            if (!res.ok) throw new Error("Network response was not ok");
                                            const text = await res.text();
                                            try {
                                                return JSON.parse(text);
                                            } catch (e) {
                                                console.error("JSON Parse Error:", text.substring(0, 100)); // Log first 100 chars
                                                throw e;
                                            }
                                        })
                                        .then(data => setLocationSuggestions(data))
                                        .catch(err => console.log("Location Search Error:", err));
                                } else {
                                    setLocationSuggestions([]);
                                }
                            }}
                        />

                        <TouchableOpacity onPress={handleUseCurrentLocation} className="p-1">
                            <Ionicons name="locate" size={22} color="#ea580c" />
                        </TouchableOpacity>
                        {/* Clear button */}
                        {locationInput.length > 0 && (
                            <TouchableOpacity onPress={() => { setLocationInput(""); setLocationSuggestions([]); }}>
                                <Ionicons name="close-circle" size={18} color="gray" />
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Suggestions Dropdown */}
                    {locationSuggestions.length > 0 && (
                        <View className="absolute top-14 left-0 right-0 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden">
                            {locationSuggestions.map((item, index) => (
                                <TouchableOpacity
                                    key={index}
                                    className="p-3 border-b border-gray-100 flex-row items-center"
                                    onPress={() => {
                                        setLocationInput(item.display_name.split(",")[0]); // Just City/Area
                                        setLocationSuggestions([]);
                                    }}
                                >
                                    <Ionicons name="location-sharp" size={16} color="gray" className="mr-2" />
                                    <Text className="text-gray-700 text-sm" numberOfLines={1}>
                                        {item.display_name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    onPress={handleSearchPress}
                    className="bg-orange-600 py-3.5 rounded-lg items-center shadow-md active:bg-orange-700"
                >
                    <Text className="text-white font-bold text-lg">Search Ads</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderCategories = () => (
        <View className="px-4 py-4">
            <Text className="text-xl font-bold text-gray-900 mb-4 text-center">Explore Categories</Text>
            <FlatList
                data={categories}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2} // Grid layout
                scrollEnabled={false}
                columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 16 }}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        className={`w-[48%] p-4 rounded-xl items-center border ${item.style.bg} ${item.style.border}`}
                        onPress={() => navigation.navigate("CategoryDetails", { categoryId: item.id, categoryName: item.category_name })}
                    >
                        <View
                            className="w-14 h-14 rounded-full items-center justify-center mb-3 shadow-sm"
                            style={{ backgroundColor: item.style.iconBg, shadowColor: item.style.shadow, shadowOpacity: 0.3, shadowRadius: 5 }}
                        >
                            {/* Trying to map icon string or fallback */}
                            {item.icon && item.icon.includes("Car") ? <FontAwesome name="car" size={24} color="white" /> :
                                item.icon && item.icon.includes("Home") ? <FontAwesome name="home" size={24} color="white" /> :
                                    item.icon && item.icon.includes("Job") ? <FontAwesome name="briefcase" size={24} color="white" /> :
                                        <FontAwesome name="tag" size={24} color="white" />
                            }
                        </View>
                        <Text className="font-bold text-gray-800 text-base mb-1 text-center">{item.category_name}</Text>
                        <Text className="text-gray-500 text-xs text-center" numberOfLines={2}>{item.description || "Browse listings"}</Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );

    const renderImageGrid = () => (
        <View className="py-6 bg-gray-50">
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
                {[
                    `${ENV.imgUrl}/images/homeimage1.jpg`,
                    `${ENV.imgUrl}/images/homeimage2.jpg`,
                    `${ENV.imgUrl}/images/homeimage3.jpg`
                ].map((uri, index) => (
                    <Image
                        key={index}
                        source={{ uri }}
                        className="w-72 h-44 rounded-xl shadow-sm"
                        resizeMode="cover"
                    />

                ))}
            </ScrollView>
        </View>
    );

    const renderWelcomeSection = () => (
        <View className="py-8 px-4 bg-white">
            <View className="rounded-2xl overflow-hidden bg-orange-50 mb-6">
                <Image
                    source={{ uri: `${ENV.imgUrl}/images/backgroundimage.png` }}
                    className="w-full h-48"
                    resizeMode="cover"
                />
            </View>
            <View className="items-center px-2">
                <Text className="text-2xl font-bold text-gray-900 text-center mb-2">
                    Welcome to <Text className="text-orange-600">Desi Help</Text>
                </Text>
                <Text className="text-gray-600 text-center leading-6 mb-6">
                    Your trusted community hub for Georgia’s Desi network — buy, sell, rent, or post ads with confidence. Connecting people since <Text className="font-bold">2014</Text>.
                </Text>
                <TouchableOpacity
                    onPress={() => {
                        if (!user) {
                            Alert.alert("Login Required", "Please log in to post an ad.", [
                                { text: "Cancel", style: "cancel" },
                                { text: "Login", onPress: () => navigation.navigate("Login") }
                            ]);
                        } else {
                            navigation.navigate("AddAd");
                        }
                    }}
                    className="bg-gray-900 px-8 py-3 rounded-full shadow-lg active:bg-gray-800"
                >
                    <Text className="text-white font-bold text-lg">Post Your Ad</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderReviews = () => (
        <View className="py-10 bg-gray-50">
            <Text className="text-2xl font-bold text-center mb-8 text-gray-900">
                What Our <Text className="text-orange-600">Users Say</Text>
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}>
                {REVIEWS.map((item) => (
                    <View key={item.id} className="bg-white p-5 rounded-2xl shadow-sm w-72 border border-gray-100">
                        <View className="flex-row items-center mb-3">
                            <Image source={{ uri: item.photo }} className="w-12 h-12 rounded-full mr-3" />
                            <View>
                                <Text className="font-bold text-gray-900 text-base">{item.name}</Text>
                                <View className="flex-row">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                        <Text key={i} className={i < item.rating ? "text-orange-400" : "text-gray-300"}>★</Text>
                                    ))}
                                </View>
                            </View>
                        </View>
                        <Text className="text-gray-600 italic leading-5">“{item.review}”</Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    );

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white">
            {renderHeader()}
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
                {renderHeroSection()}
                {renderCategories()}
                {renderImageGrid()}
                {renderWelcomeSection()}
                {renderReviews()}

                {/* Copyright Footer */}
                <View style={{ backgroundColor: '#1a1a1a', paddingVertical: 14, paddingHorizontal: 20, paddingBottom: 14 + insets.bottom, alignItems: 'center' }}>
                    <Text style={{ color: '#aaaaaa', fontSize: 12, fontFamily: 'System', letterSpacing: 0.3 }}>
                        © Beedata Technology. All rights reserved.
                    </Text>
                </View>
            </ScrollView>

            {/* Category Modal */}
            <Modal visible={showCategoryModal} animationType="slide" transparent={true}>
                <View className="flex-1 bg-black/50 justify-end">
                    <View className="bg-white rounded-t-2xl h-[50%] overflow-hidden">
                        <View className="p-4 border-b border-gray-100 flex-row justify-between items-center bg-gray-50">
                            <Text className="text-lg font-bold">Select Category</Text>
                            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                                <Ionicons name="close" size={24} color="gray" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView contentContainerStyle={{ padding: 8 }}>
                            {categories.map((cat) => (
                                <TouchableOpacity
                                    key={cat.id}
                                    className="p-4 border-b border-gray-100 flex-row items-center active:bg-gray-50"
                                    onPress={() => {
                                        setSelectedCategory(cat);
                                        setShowCategoryModal(false);
                                    }}
                                >
                                    <View className="w-8 h-8 rounded-full items-center justify-center mr-3" style={{ backgroundColor: cat.style?.bg || "#f3f4f6" }}>
                                        <Text className="text-gray-700 font-bold">{cat.category_name.charAt(0)}</Text>
                                    </View>
                                    <Text className="text-base text-gray-800 font-medium">{cat.category_name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

export default HomeScreen;
