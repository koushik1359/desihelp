import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, Alert, Modal, ScrollView, TextInput, Switch, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAdsByCategory } from "../api/adApi";
import { getCategoryFilters } from "../api/categoryApi";
import ENV from "../Config";
import { Ionicons } from '@expo/vector-icons';

const CategoryScreen = ({ route, navigation }) => {
    const { categoryId, categoryName } = route.params;
    const screenWidth = Dimensions.get('window').width;
    const cardWidth = (screenWidth - 48) / 2; // (Screen Width - (Padding 16 * 2 + Gap 16)) / 2

    // Data State
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [loadingFilters, setLoadingFilters] = useState(false);
    const [dynamicFilters, setDynamicFilters] = useState({ common_filters: {}, filters: [] });
    const [appliedFilters, setAppliedFilters] = useState({});

    useEffect(() => {
        fetchAds();
        fetchFilters();
        navigation.setOptions({ title: categoryName });
    }, []);

    const fetchFilters = async () => {
        setLoadingFilters(true);
        try {
            const filtersData = await getCategoryFilters(categoryId);
            setDynamicFilters(filtersData);
        } catch (e) {
            console.error('Error loading filters:', e);
        } finally {
            setLoadingFilters(false);
        }
    };

    const fetchAds = async (filters = {}) => {
        setLoading(true);
        try {
            // TODO: Update API to support filters
            const fetchedAds = await getAdsByCategory(categoryId);

            // Client-side filtering as fallback
            let filteredAds = fetchedAds;

            if (Object.keys(filters).length > 0) {
                filteredAds = fetchedAds.filter(ad => {
                    // Filter by max price
                    if (filters.max_price && ad.price > parseFloat(filters.max_price)) {
                        return false;
                    }

                    // Filter by dynamic fields
                    if (ad.fields) {
                        const adFields = typeof ad.fields === 'string' ? JSON.parse(ad.fields) : ad.fields;
                        for (const [key, value] of Object.entries(filters)) {
                            if (key !== 'max_price' && key !== 'recently_added') {
                                if (adFields[key] && adFields[key] !== value) {
                                    return false;
                                }
                            }
                        }
                    }

                    return true;
                });
            }

            setAds(filteredAds);
        } catch (error) {
            Alert.alert("Error", "Failed to load ads");
        } finally {
            setLoading(false);
        }
    };

    const updateFilterValue = (key, value) => {
        setAppliedFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const handleApplyFilters = () => {
        setShowFilterModal(false);
        fetchAds(appliedFilters);
    };

    const handleClearFilters = () => {
        setAppliedFilters({});
        fetchAds({});
    };

    const renderAd = ({ item }) => {
        // Get first image
        let imageUrl = null;
        if (item.images && item.images.length > 0) {
            // Handle if images is a string JSON
            let imagesArray = item.images;
            if (typeof imagesArray === 'string') {
                try { imagesArray = JSON.parse(imagesArray); } catch (e) { }
            }
            if (Array.isArray(imagesArray) && imagesArray.length > 0) {
                const firstImg = imagesArray[0];
                imageUrl = firstImg.startsWith('http')
                    ? firstImg
                    : `${ENV.imgUrl}${firstImg.startsWith('/') ? '' : '/'}${firstImg}`;
            }
        }

        return (
            <TouchableOpacity
                style={{ width: cardWidth }}
                className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 mb-4"
                onPress={() => navigation.navigate("AdDetails", { adId: item.id })}
            >
                <View className="h-40 bg-gray-200 w-full relative">
                    {imageUrl ? (
                        <Image
                            source={{ uri: imageUrl }}
                            className="w-full h-full"
                            resizeMode="cover"
                        />
                    ) : (
                        <View className="w-full h-full items-center justify-center">
                            <Ionicons name="image-outline" size={40} color="gray" />
                        </View>
                    )}
                    <View className="absolute top-2 right-2 bg-white px-2 py-1 rounded-full">
                        <Text className="text-xs font-bold text-gray-800">
                            {item.status === 'active' ? 'ACTIVE' : (item.ad_type === 'sell' ? 'FOR SALE' : 'WANTED')}
                        </Text>
                    </View>
                </View>

                <View className="p-3">
                    <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
                        {item.title || "Untitled Ad"}
                    </Text>
                    <Text className="text-orange-600 font-bold text-md mt-1">
                        {item.price ? `$${item.price}` : "Price on Request"}
                    </Text>
                    <View className="flex-row items-center mt-2">
                        <Ionicons name="location-outline" size={14} color="gray" />
                        <Text className="text-gray-500 text-xs ml-1" numberOfLines={1}>
                            {(() => {
                                try {
                                    if (!item.location) return "Location N/A";
                                    const locArgs = typeof item.location === 'string'
                                        ? JSON.parse(item.location)
                                        : item.location;
                                    return locArgs?.address || "Location N/A";
                                } catch (e) {
                                    return "Location N/A";
                                }
                            })()}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const activeFilterCount = Object.keys(appliedFilters).filter(key => appliedFilters[key]).length;

    return (
        <SafeAreaView className="flex-1 bg-gray-50 from-gray-50 to-white" edges={['top', 'left', 'right']}>
            <View className="px-4 py-3 flex-row items-center bg-white border-b border-gray-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 mr-2">
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-xl font-bold flex-1">{categoryName}</Text>

                {/* Filter Button */}
                <TouchableOpacity
                    onPress={() => setShowFilterModal(true)}
                    className="bg-orange-600 p-2 rounded-lg relative"
                >
                    <Ionicons name="options-outline" size={20} color="white" />
                    {activeFilterCount > 0 && (
                        <View className="absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 items-center justify-center">
                            <Text className="text-white text-xs font-bold">{activeFilterCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {loading ? (
                <View className="flex-1 justify-center items-center">
                    <ActivityIndicator size="large" color="#ea580c" />
                </View>
            ) : (
                <FlatList
                    data={ads}
                    renderItem={renderAd}
                    keyExtractor={(item) => item.id?.toString()}
                    numColumns={2}
                    contentContainerStyle={{ padding: 16 }}
                    columnWrapperStyle={{ justifyContent: 'space-between' }}
                    ListEmptyComponent={
                        <View className="flex-1 items-center justify-center mt-20">
                            <Ionicons name="albums-outline" size={64} color="#d1d5db" />
                            <Text className="text-gray-500 mt-4 text-lg">
                                {activeFilterCount > 0 ? 'No ads match your filters.' : 'No ads in this category yet.'}
                            </Text>
                            {activeFilterCount > 0 && (
                                <TouchableOpacity onPress={handleClearFilters} className="mt-4">
                                    <Text className="text-orange-600 font-semibold">Clear Filters</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    }
                />
            )}

            {/* Filter Modal */}
            <Modal visible={showFilterModal} animationType="slide" presentationStyle="pageSheet">
                <SafeAreaView className="flex-1 bg-white" edges={['top']}>
                    <View className="px-4 py-4 border-b border-gray-100 flex-row justify-between items-center bg-gray-50">
                        <Text className="text-xl font-bold text-gray-900">Filters</Text>
                        <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                            <Text className="text-orange-600 font-bold">Close</Text>
                        </TouchableOpacity>
                    </View>

                    {loadingFilters ? (
                        <ActivityIndicator size="large" color="#ea580c" className="mt-20" />
                    ) : (
                        <ScrollView className="flex-1 p-5">

                            {/* Common Filters -> Max Price */}
                            {dynamicFilters.common_filters?.max_price && (
                                <View className="mb-6">
                                    <Text className="font-semibold text-gray-700 mb-2">Max Price ($)</Text>
                                    <TextInput
                                        placeholder={`Max: ${dynamicFilters.common_filters.max_price.max}`}
                                        keyboardType="numeric"
                                        className="border border-gray-300 rounded-lg p-3 bg-white"
                                        value={String(appliedFilters.max_price || '')}
                                        onChangeText={(val) => updateFilterValue('max_price', val)}
                                    />
                                </View>
                            )}

                            {/* Common Filters -> Recently Added */}
                            {dynamicFilters.common_filters?.recently_added && (
                                <View className="mb-6 flex-row justify-between items-center bg-gray-50 p-3 rounded-lg">
                                    <Text className="font-semibold text-gray-700">Recently Added (7 Days)</Text>
                                    <Switch
                                        value={!!appliedFilters.recently_added}
                                        onValueChange={(val) => updateFilterValue('recently_added', val)}
                                        trackColor={{ false: "#767577", true: "#ea580c" }}
                                    />
                                </View>
                            )}

                            {/* Dynamic Fields */}
                            {dynamicFilters.filters?.map((field, index) => {
                                return (
                                    <View key={index} className="mb-5">
                                        <Text className="font-semibold text-gray-800 mb-2">{field.label}</Text>

                                        {/* TEXT / NUMBER input */}
                                        {(field.type === 'text' || field.type === 'number') && (
                                            <TextInput
                                                className="border border-gray-300 rounded-lg p-3 bg-white"
                                                placeholder={field.placeholder || `Enter ${field.label}`}
                                                keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                                                value={appliedFilters[field.field_name] || ''}
                                                onChangeText={(val) => updateFilterValue(field.field_name, val)}
                                            />
                                        )}

                                        {/* DATE input (simple text for now) */}
                                        {field.type === 'date' && (
                                            <TextInput
                                                className="border border-gray-300 rounded-lg p-3 bg-white"
                                                placeholder="YYYY-MM-DD"
                                                value={appliedFilters[field.field_name] || ''}
                                                onChangeText={(val) => updateFilterValue(field.field_name, val)}
                                            />
                                        )}

                                        {/* SELECT dropdown (simulated w/ views) */}
                                        {field.type === 'select' && (
                                            <View className="flex-row flex-wrap gap-2">
                                                {field.options?.map((opt, i) => (
                                                    <TouchableOpacity
                                                        key={i}
                                                        onPress={() => updateFilterValue(field.field_name, opt)}
                                                        className={`px-3 py-2 rounded-full border ${appliedFilters[field.field_name] === opt
                                                            ? 'bg-orange-100 border-orange-500'
                                                            : 'bg-white border-gray-300'
                                                            }`}
                                                    >
                                                        <Text className={appliedFilters[field.field_name] === opt ? 'text-orange-700' : 'text-gray-600'}>
                                                            {opt}
                                                        </Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        )}

                                        {/* CHECKBOX (similar to select but multi logic needed? usually singular in this app) */}
                                        {field.type === 'checkbox' && (
                                            <View className="flex-row flex-wrap gap-2">
                                                {field.options?.map((opt, i) => (
                                                    <TouchableOpacity
                                                        key={i}
                                                        onPress={() => updateFilterValue(field.field_name, opt)}
                                                        className={`px-3 py-2 rounded-full border ${appliedFilters[field.field_name] === opt
                                                            ? 'bg-orange-100 border-orange-500'
                                                            : 'bg-white border-gray-300'
                                                            }`}
                                                    >
                                                        <Text>{opt}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        )}

                                    </View>
                                );
                            })}

                            <View className="h-10" />
                        </ScrollView>
                    )}

                    {/* Apply Button Footer */}
                    <View className="p-4 border-t border-gray-100 bg-white">
                        <TouchableOpacity
                            onPress={handleClearFilters}
                            className="bg-gray-200 rounded-xl py-3 items-center mb-3"
                        >
                            <Text className="text-gray-700 font-bold text-lg">Clear All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={handleApplyFilters}
                            className="bg-orange-600 rounded-xl py-3 items-center"
                        >
                            <Text className="text-white font-bold text-lg">Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>

        </SafeAreaView>
    );
};

export default CategoryScreen;
