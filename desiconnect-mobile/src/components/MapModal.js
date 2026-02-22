import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const MapModal = ({ visible, onClose, onLocationSelect }) => {
    const [searchText, setSearchText] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingCurrent, setLoadingCurrent] = useState(false);

    // Search for locations using Nominatim
    useEffect(() => {
        if (searchText.trim().length < 3) {
            setSuggestions([]);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=10&q=${encodeURIComponent(searchText)}`,
                    { headers: { 'User-Agent': 'DesiConnectMobile/1.0' } }
                );
                const data = await response.json();
                setSuggestions(data || []);
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setLoading(false);
            }
        }, 500); // Slightly longer debounce so they can type

        return () => clearTimeout(timer);
    }, [searchText]);

    // Handle user selecting a text suggestion
    const handleSelectSuggestion = (item) => {
        const location = {
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
            address: item.display_name
        };

        onLocationSelect(location);
        handleClose();
    };

    // Get current device location
    const handleCurrentLocation = async () => {
        try {
            setLoadingCurrent(true);

            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Location permission is required to use this feature.');
                setLoadingCurrent(false);
                return;
            }

            const position = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const { latitude, longitude } = position.coords;

            // Reverse geocode to get the address string for the backend form
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
                { headers: { 'User-Agent': 'DesiConnectMobile/1.0' } }
            );
            const data = await response.json();

            const location = {
                latitude,
                longitude,
                address: data.display_name || 'My Current Location'
            };

            onLocationSelect(location);
            handleClose();

        } catch (error) {
            console.error('Error getting current location:', error);
            Alert.alert('Error', 'Failed to get current location. Please try again.');
        } finally {
            setLoadingCurrent(false);
        }
    };

    const handleClose = () => {
        setSearchText('');
        setSuggestions([]);
        onClose();
    };

    // Render individual search result row
    const renderSuggestionItem = ({ item }) => (
        <TouchableOpacity
            style={{ borderBottomWidth: 1, borderColor: '#e5e7eb' }}
            className="p-4 flex-row items-center active:bg-gray-50"
            onPress={() => handleSelectSuggestion(item)}
        >
            <View className="bg-gray-100 p-2 rounded-full mr-3">
                <Ionicons name="location-outline" size={20} color="#6b7280" />
            </View>
            <Text className="text-gray-800 flex-1 leading-5" numberOfLines={2}>
                {item.display_name}
            </Text>
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                className="flex-1 bg-white"
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                {/* Header */}
                <View className="px-4 py-4 flex-row justify-between items-center shadow-sm z-10 bg-white">
                    <Text className="text-xl font-bold text-gray-900">Search Location</Text>
                    <TouchableOpacity onPress={handleClose} className="p-1">
                        <Ionicons name="close" size={28} color="#374151" />
                    </TouchableOpacity>
                </View>

                {/* Search Bar Container */}
                <View className="px-4 pt-2 pb-4 bg-white z-10 shadow-sm border-b border-gray-100">
                    <View className="flex-row items-center border border-orange-500 bg-orange-50/30 rounded-xl px-4 py-3">
                        <Ionicons name="search" size={22} color="#ea580c" />
                        <TextInput
                            className="flex-1 ml-3 text-base text-gray-900 font-medium"
                            placeholder="Type a city, neighborhood, or building..."
                            placeholderTextColor="#9ca3af"
                            value={searchText}
                            onChangeText={setSearchText}
                            autoCapitalize="sentences"
                            autoFocus={true}
                            clearButtonMode="while-editing"
                        />
                        {loading && <ActivityIndicator size="small" color="#ea580c" />}
                    </View>
                </View>

                {/* Main Content Area */}
                <View className="flex-1 bg-gray-50">

                    {/* Only show "Use Current Location" if they aren't typing a search */}
                    {searchText.length === 0 && (
                        <TouchableOpacity
                            onPress={handleCurrentLocation}
                            disabled={loadingCurrent}
                            className={`flex-row items-center bg-white p-4 border-b border-gray-100 ${loadingCurrent ? 'opacity-60' : ''}`}
                        >
                            <View className="bg-blue-100 p-2 rounded-full mr-3">
                                {loadingCurrent ? (
                                    <ActivityIndicator size="small" color="#2563eb" />
                                ) : (
                                    <Ionicons name="navigate" size={20} color="#2563eb" />
                                )}
                            </View>
                            <View>
                                <Text className="text-blue-600 font-bold text-base">
                                    Use my current location
                                </Text>
                                <Text className="text-gray-500 text-sm mt-0.5">
                                    Requires GPS permission
                                </Text>
                            </View>
                        </TouchableOpacity>
                    )}

                    {/* Results List */}
                    {suggestions.length > 0 ? (
                        <FlatList
                            data={suggestions}
                            keyExtractor={(item) => item.place_id.toString()}
                            renderItem={renderSuggestionItem}
                            keyboardShouldPersistTaps="handled"
                            contentContainerStyle={{ paddingBottom: 20 }}
                            className="bg-white"
                        />
                    ) : searchText.trim().length >= 3 && !loading ? (
                        <View className="p-8 items-center justify-center mt-10">
                            <Ionicons name="map-outline" size={48} color="#d1d5db" className="mb-4" />
                            <Text className="text-gray-500 text-base text-center font-medium">No matches found</Text>
                            <Text className="text-gray-400 text-sm text-center mt-2">Try searching for a broader area</Text>
                        </View>
                    ) : null}
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
};

export default MapModal;
