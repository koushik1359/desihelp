import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, ActivityIndicator, ScrollView, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const MapModal = ({ visible, onClose, onLocationSelect }) => {
    const [searchText, setSearchText] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [loadingCurrent, setLoadingCurrent] = useState(false);

    // Search for locations using Nominatim
    useEffect(() => {
        if (searchText.length < 3) {
            setSuggestions([]);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setLoading(true);
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(searchText)}`,
                    {
                        headers: {
                            'User-Agent': 'DesiConnectMobile/1.0'
                        }
                    }
                );
                const data = await response.json();
                setSuggestions(data || []);
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setLoading(false);
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [searchText]);

    // Handle location selection from search
    const handleSelectSuggestion = (item) => {
        const location = {
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
            address: item.display_name
        };
        setSelectedLocation(location);
        setSearchText(item.display_name);
        setSuggestions([]);
    };

    // Get current location
    const handleCurrentLocation = async () => {
        try {
            setLoadingCurrent(true);

            // Request permissions
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Location permission is required to use this feature.');
                setLoadingCurrent(false);
                return;
            }

            // Get current position
            const position = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const { latitude, longitude } = position.coords;

            // Reverse geocode to get address
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
                {
                    headers: {
                        'User-Agent': 'DesiConnectMobile/1.0'
                    }
                }
            );
            const data = await response.json();

            const location = {
                latitude,
                longitude,
                address: data.display_name || 'Current Location'
            };

            setSelectedLocation(location);
            setSearchText(location.address);
        } catch (error) {
            console.error('Error getting current location:', error);
            Alert.alert('Error', 'Failed to get current location. Please try again.');
        } finally {
            setLoadingCurrent(false);
        }
    };

    // Confirm selection
    const handleConfirm = () => {
        if (selectedLocation) {
            onLocationSelect(selectedLocation);
            onClose();
            // Reset state
            setSearchText('');
            setSelectedLocation(null);
            setSuggestions([]);
        } else {
            Alert.alert('No Location Selected', 'Please search and select a location first.');
        }
    };

    const handleClose = () => {
        onClose();
        setSearchText('');
        setSelectedLocation(null);
        setSuggestions([]);
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={handleClose}
        >
            <View className="flex-1 bg-white">
                {/* Header */}
                <View className="px-4 py-4 border-b border-gray-200 bg-gray-50">
                    <View className="flex-row justify-between items-center">
                        <Text className="text-xl font-bold text-gray-900">Select Location</Text>
                        <TouchableOpacity onPress={handleClose}>
                            <Ionicons name="close" size={28} color="#374151" />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView className="flex-1 p-4">
                    {/* Search Input */}
                    <View className="mb-4">
                        <Text className="text-gray-700 font-medium mb-2">Search for a place</Text>
                        <View className="flex-row items-center bg-gray-50 border border-gray-300 rounded-lg px-3 py-3">
                            <Ionicons name="search" size={20} color="#9ca3af" />
                            <TextInput
                                className="flex-1 ml-2 text-base text-gray-900"
                                placeholder="Enter city, area, or place..."
                                value={searchText}
                                onChangeText={setSearchText}
                                autoCapitalize="none"
                            />
                            {loading && <ActivityIndicator size="small" color="#ea580c" />}
                        </View>

                        {/* Suggestions Dropdown */}
                        {suggestions.length > 0 && (
                            <View className="mt-2 bg-white border border-gray-200 rounded-lg shadow-lg">
                                {suggestions.map((item) => (
                                    <TouchableOpacity
                                        key={item.place_id}
                                        className="p-3 border-b border-gray-100"
                                        onPress={() => handleSelectSuggestion(item)}
                                    >
                                        <Text className="text-gray-900" numberOfLines={2}>
                                            {item.display_name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Current Location Button */}
                    <TouchableOpacity
                        onPress={handleCurrentLocation}
                        disabled={loadingCurrent}
                        className={`flex-row items-center justify-center bg-blue-50 border border-blue-300 rounded-lg p-4 mb-4 ${loadingCurrent ? 'opacity-50' : ''}`}
                    >
                        {loadingCurrent ? (
                            <ActivityIndicator size="small" color="#3b82f6" />
                        ) : (
                            <>
                                <Ionicons name="locate" size={20} color="#3b82f6" />
                                <Text className="ml-2 text-blue-600 font-semibold">Use Current Location</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {/* Selected Location Display */}
                    {selectedLocation && (
                        <View className="bg-green-50 border border-green-300 rounded-lg p-4 mb-4">
                            <View className="flex-row items-start">
                                <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
                                <View className="flex-1 ml-3">
                                    <Text className="text-green-800 font-semibold mb-1">Location Selected</Text>
                                    <Text className="text-green-700 text-sm">{selectedLocation.address}</Text>
                                    <Text className="text-green-600 text-xs mt-1">
                                        Lat: {selectedLocation.latitude.toFixed(6)}, Lng: {selectedLocation.longitude.toFixed(6)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    )}

                    {/* Info Box */}
                    <View className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                        <View className="flex-row items-start">
                            <Ionicons name="information-circle" size={20} color="#ea580c" />
                            <Text className="flex-1 ml-2 text-orange-800 text-sm">
                                Search for a location or use your current location. The selected location will be used for your ad.
                            </Text>
                        </View>
                    </View>
                </ScrollView>

                {/* Footer Buttons */}
                <View className="p-4 border-t border-gray-200 bg-white">
                    <TouchableOpacity
                        onPress={handleConfirm}
                        className={`rounded-xl py-4 items-center ${selectedLocation ? 'bg-orange-600' : 'bg-gray-300'}`}
                        disabled={!selectedLocation}
                    >
                        <Text className="text-white font-bold text-lg">
                            Confirm Location
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default MapModal;
