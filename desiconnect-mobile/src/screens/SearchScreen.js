import React, { useState, useEffect } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, ScrollView, Modal, Image, ActivityIndicator, Alert, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from '@expo/vector-icons';
import { getAllCategories, getCategoryFilters } from "../api/categoryApi";
import { searchAds } from "../api/adApi";
import ENV from "../Config";

const SearchScreen = ({ navigation, route }) => {
    // Data State
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [ads, setAds] = useState([]);

    // UI State
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [loadingFilters, setLoadingFilters] = useState(false);

    // Filters State
    const [searchKey, setSearchKey] = useState("");
    const [dynamicFilters, setDynamicFilters] = useState({ common_filters: {}, filters: [] });
    const [appliedFilters, setAppliedFilters] = useState({});

    const { initialCategory, initialLocation } = route.params || {};

    useEffect(() => {
        const loadInitialData = async () => {
            const data = await getAllCategories();
            setCategories(data);

            if (initialCategory) {
                // Find the full category object if we only have ID, or use passed object
                const cat = data.find(c => c.id === initialCategory.id) || initialCategory;
                handleSelectCategory(cat);
            } else if (data.length > 0 && !selectedCategory) {
                handleSelectCategory(data[0]);
            }
        };
        loadInitialData();
    }, [initialCategory]);

    // Handle Location from Params
    useEffect(() => {
        if (initialLocation && selectedCategory) {
            // Check if there is a location field in the dynamic filters
            // This is tricky because we need to know WHICH field is the location field.
            // For now, we might need to wait for filters to load or just set it generically?
            // Actually, FilterSidebar in web app sets 'location' or specific fields. 
            // Let's assume a generic 'location' filter for now if it exists, or try to map it.
            // Simplified: The user wants to SEARCH. 
            // We should probably just auto-trigger search if params are present.
        }
    }, [initialLocation, selectedCategory]);

    // Fetch Categories

    // Handle Category Selection
    const handleSelectCategory = async (cat) => {
        setSelectedCategory(cat);
        setShowCategoryModal(false);
        setAds([]);
        setHasSearched(false);
        setAppliedFilters({}); // Reset filters on category change

        // Fetch specific filters for this category
        setLoadingFilters(true);
        try {
            const filtersData = await getCategoryFilters(cat.id);
            setDynamicFilters(filtersData);
            // Set default common filters if any
            if (filtersData.common_filters?.max_price) {
                setAppliedFilters(prev => ({ ...prev, max_price: filtersData.common_filters.max_price.max }));
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingFilters(false);
        }
    };

    // Update specific filter value
    const updateFilterValue = (key, value) => {
        setAppliedFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    // Search Action
    const handleSearch = async () => {
        if (!selectedCategory) {
            Alert.alert("Select Category", "Please select a category first.");
            return;
        }

        setLoading(true);
        setHasSearched(true);
        setShowFilterModal(false); // Close modal if open

        try {
            // Merge searchKey into filters
            const finalFilters = { ...appliedFilters };
            if (searchKey) finalFilters.search_key = searchKey;

            const results = await searchAds(selectedCategory.id, finalFilters);
            setAds(results);
        } catch (error) {
            Alert.alert("Error", "Search failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Render ad item
    const renderAd = ({ item }) => {
        let imageUrl = null;
        if (item.images && item.images.length > 0) {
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
                className="flex-row bg-white p-3 mb-3 rounded-xl shadow-sm border border-gray-100"
                onPress={() => navigation.navigate("AdDetails", { adId: item.id })}
            >
                <View className="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden mr-3">
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} className="w-full h-full" resizeMode="cover" />
                    ) : (
                        <View className="w-full h-full items-center justify-center">
                            <Ionicons name="image-outline" size={24} color="gray" />
                        </View>
                    )}
                </View>
                <View className="flex-1 justify-between py-1">
                    <Text className="text-gray-900 font-bold text-base" numberOfLines={2}>
                        {item.title}
                    </Text>
                    <Text className="text-gray-500 text-xs mt-1" numberOfLines={1}>
                        {(() => {
                            try {
                                if (!item.location) return "Location N/A";
                                const locArgs = typeof item.location === 'string' ? JSON.parse(item.location) : item.location;
                                return locArgs?.address || "Location N/A";
                            } catch (e) { return "Location N/A"; }
                        })()}
                    </Text>
                    <Text className="text-orange-600 font-bold text-lg">
                        {item.price ? `$${item.price}` : "N/A"}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>

            {/* Top Bar */}
            <View className="px-4 py-3 border-b border-gray-100 flex-row items-center gap-3">
                {/* Category Selector Button */}
                <TouchableOpacity
                    onPress={() => setShowCategoryModal(true)}
                    className="flex-row items-center bg-gray-100 px-3 py-2 rounded-lg"
                >
                    <Text className="mr-1 font-semibold text-gray-700 max-w-[100px]" numberOfLines={1}>
                        {selectedCategory ? selectedCategory.category_name : "Category"}
                    </Text>
                    <Ionicons name="chevron-down" size={16} color="gray" />
                </TouchableOpacity>

                {/* Search Input */}
                <View className="flex-1 flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
                    <Ionicons name="search" size={18} color="gray" />
                    <TextInput
                        placeholder="Search..."
                        className="flex-1 ml-2 text-gray-900 h-6 p-0 bg-transparent text-base"
                        value={searchKey}
                        onChangeText={setSearchKey}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                </View>

                {/* Filter Button */}
                <TouchableOpacity
                    onPress={() => setShowFilterModal(true)}
                    className="bg-orange-600 p-2 rounded-lg"
                >
                    <Ionicons name="options-outline" size={20} color="white" />
                </TouchableOpacity>
            </View>

            {/* Content Body */}
            <View className="flex-1 bg-slate-50 p-4">
                {loading ? (
                    <ActivityIndicator size="large" color="#ea580c" className="mt-8" />
                ) : (
                    <FlatList
                        data={ads}
                        renderItem={renderAd}
                        keyExtractor={(item) => item.id?.toString()}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View className="items-center mt-20">
                                {hasSearched ? (
                                    <View>
                                        <Ionicons name="search-outline" size={48} color="#d1d5db" />
                                        <Text className="text-gray-400 mt-2">No results found.</Text>
                                    </View>
                                ) : (
                                    <View>
                                        <Ionicons name="bulb-outline" size={48} color="#d1d5db" />
                                        <Text className="text-gray-400 mt-2 text-center px-10">Select a category and hit the filter button to refine your search.</Text>
                                    </View>
                                )}
                            </View>
                        }
                    />
                )}
            </View>

            {/* --- Filter Modal --- */}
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
                            onPress={handleSearch}
                            className="bg-orange-600 rounded-xl py-3 items-center"
                        >
                            <Text className="text-white font-bold text-lg">Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </Modal>

            {/* Category Selection Modal */}
            <Modal visible={showCategoryModal} animationType="fade" transparent={true}>
                <View className="flex-1 bg-black/50 justify-center px-5">
                    <View className="bg-white rounded-2xl h-[60%] overflow-hidden">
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
                                    onPress={() => handleSelectCategory(cat)}
                                >
                                    <View className="w-8 h-8 bg-orange-100 rounded-full items-center justify-center mr-3">
                                        <Text className="text-orange-600 font-bold">{cat.category_name.charAt(0)}</Text>
                                    </View>
                                    <Text className="text-base text-gray-800 font-medium">{cat.category_name}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

export default SearchScreen;
