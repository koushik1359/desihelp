import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator, Modal, FlatList, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAllCategories } from "../api/categoryApi";
import { getFieldsByCategory } from "../api/categoryFieldApi";
import { createAd, updateAd } from "../api/adApi";
import { getCurrentUser } from "../api/authApi";
import * as ImagePicker from 'expo-image-picker';
import Ionicons from '@expo/vector-icons/Ionicons';
import MapModal from '../components/MapModal';
import DateTimePicker from '@react-native-community/datetimepicker';

const AddAdScreen = ({ navigation, route }) => {
    // Check if we're in edit mode
    const editMode = route?.params?.editMode || false;
    const existingAd = route?.params?.adData || null;
    // --- STATE ---
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [categoryFields, setCategoryFields] = useState([]);

    // Form Data
    const [formData, setFormData] = useState({
        title: "",
        price: "",
        description: "",
        contact_phone: "",
        contact_email: ""
    });
    const [dynamicFields, setDynamicFields] = useState({}); // Dynamic fields from DB
    const [images, setImages] = useState([]);
    const [locationInput, setLocationInput] = useState("");
    const [locationCoords, setLocationCoords] = useState(null); // { latitude, longitude }

    // UI State
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showMapModal, setShowMapModal] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);

    // Date Picker State
    const [showDatePicker, setShowDatePicker] = useState({}); // Example: { 'Travel Date': true }

    // Dynamic Map State
    const [activeLocationField, setActiveLocationField] = useState(null);


    useEffect(() => {
        loadInitialData();
        // If edit mode, pre-fill data
        if (editMode && existingAd) {
            prefillAdData(existingAd);
        }
    }, []);

    // 1. Load Categories & User
    const loadInitialData = async () => {
        try {
            setLoading(true);
            const [cats, user] = await Promise.all([
                getAllCategories(),
                getCurrentUser()
            ]);

            if (!user) {
                Alert.alert("Login Required", "Please log in to post an ad.", [
                    { text: "OK", onPress: () => navigation.replace("Login") }
                ]);
                return;
            }

            setCategories(cats);
            setCurrentUser(user);
        } catch (error) {
            console.error("Init Error", error);
            Alert.alert("Error", "Failed to load categories.");
        } finally {
            setLoading(false);
        }
    };

    // 2. Load Dynamic Fields when Category Changes
    useEffect(() => {
        if (selectedCategory) {
            fetchFields(selectedCategory.id);
            // Reset dynamic fields
            setDynamicFields({});
        }
    }, [selectedCategory]);

    const fetchFields = async (catId) => {
        setLoading(true);
        try {
            const fields = await getFieldsByCategory(catId);
            setCategoryFields(fields.data || []);
        } catch (error) {
            console.error("Field Fetch Error", error);
        } finally {
            setLoading(false);
        }
    };

    // Pre-fill data for edit mode
    const prefillAdData = (ad) => {
        // Set basic form data
        setFormData({
            title: ad.title || "",
            price: ad.price?.toString() || "",
            description: ad.description || "",
            contact_phone: ad.contact_phone || "",
            contact_email: ad.contact_email || ""
        });

        // Set location
        setLocationInput(ad.location || "");
        if (ad.latitude && ad.longitude) {
            setLocationCoords({
                latitude: ad.latitude,
                longitude: ad.longitude
            });
        }

        // Set category
        const category = categories.find(c => c.id === ad.category_id);
        if (category) {
            setSelectedCategory(category);
        }

        // Parse and set dynamic fields
        if (ad.fields) {
            try {
                const parsedFields = typeof ad.fields === 'string' ? JSON.parse(ad.fields) : ad.fields;
                setDynamicFields(parsedFields);
            } catch (e) {
                console.error('Error parsing fields:', e);
            }
        }

        // Note: Images from existing ad are not pre-filled (would need URL to URI conversion)
    };

    // --- HANDLERS ---

    const handleStaticChange = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleDynamicChange = (key, value) => {
        setDynamicFields(prev => ({ ...prev, [key]: value }));
    };

    const handleDynamicDateChange = (event, selectedDate, key) => {
        setShowDatePicker(prev => ({ ...prev, [key]: false }));
        if (selectedDate) {
            handleDynamicChange(key, selectedDate.toISOString().split('T')[0]); // YYYY-MM-DD
        }
    };

    const handleDynamicLocationSelect = (location) => {
        if (activeLocationField) {
            // Match the web app structure: value is an object with { address, lat, lng }
            handleDynamicChange(activeLocationField, {
                address: location.address,
                lat: location.latitude,
                lng: location.longitude
            });
            setActiveLocationField(null);
            setShowMapModal(false);
        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true, // If supported by Expo SDK version
            quality: 0.8,
        });

        if (!result.canceled) {
            setImages(prev => [...prev, ...result.assets]);
        }
    };

    const removeImage = (index) => {
        setImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleLocationSelect = (location) => {
        if (activeLocationField) {
            handleDynamicLocationSelect(location);
        } else {
            // Static basic location
            setLocationInput(location.address);
            setLocationCoords({
                latitude: location.latitude,
                longitude: location.longitude
            });
        }
    };

    const handleSubmit = async () => {
        // Validation
        if (!selectedCategory) return Alert.alert("Missing Info", "Please select a category.");
        if (!formData.title || !formData.price || !formData.description) return Alert.alert("Missing Info", "Title, Price, and Description are required.");
        if (!locationInput) return Alert.alert("Missing Info", "Location is required.");
        if (!currentUser) return Alert.alert("Auth Error", "You must be logged in.");

        setSubmitting(true);
        try {
            const finalData = {
                ...formData,
                fields: JSON.stringify(dynamicFields),
                user_id: currentUser.id,
                category_id: selectedCategory.id,
                location: locationInput,
                latitude: locationCoords?.latitude || null,
                longitude: locationCoords?.longitude || null,
            };

            if (editMode && existingAd) {
                // Update existing ad
                await updateAd(existingAd.id, finalData, images);
                Alert.alert("Success", "Your ad has been updated!", [
                    { text: "OK", onPress: () => navigation.goBack() }
                ]);
            } else {
                // Create new ad
                await createAd(finalData, images);
                Alert.alert("Success", "Your ad has been posted!", [
                    { text: "OK", onPress: () => navigation.goBack() }
                ]);
            }
        } catch (error) {
            Alert.alert("Error", editMode ? "Failed to update ad. Please try again." : "Failed to post ad. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // --- RENDER HELPERS ---

    const renderDynamicInput = (field) => {
        const key = field.field_name || field.name;
        const type = field.input_type || field.field_type;
        const isLocationField = ["from_location", "to_location"].includes(key.toLowerCase());

        // 1. SPECIAL LOCATION FIELDS (from_location, to_location)
        if (isLocationField) {
            const displayAddress = dynamicFields[key]?.address || dynamicFields[key] || "";
            return (
                <View key={field.id} className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">{field.field_label || field.label || key}</Text>
                    <TouchableOpacity
                        onPress={() => {
                            setActiveLocationField(key);
                            setShowMapModal(true);
                        }}
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex-row items-center justify-between"
                    >
                        <View className="flex-row items-center flex-1">
                            <Ionicons name="location-outline" size={20} color="#ea580c" />
                            <Text className={`ml-2 flex-1 ${displayAddress ? 'text-gray-900' : 'text-gray-400'}`} numberOfLines={1}>
                                {displayAddress || "Enter or select location"}
                            </Text>
                        </View>
                        <Ionicons name={displayAddress ? "create-outline" : "chevron-forward"} size={20} color="gray" />
                    </TouchableOpacity>
                </View>
            );
        }

        // 2. TEXT & NUMBER
        if ((type === 'text' || type === 'number') && !isLocationField) {
            return (
                <View key={field.id} className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">{field.field_label || field.label || key}</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base"
                        placeholder={field.placeholder || `Enter ${field.field_label || field.label || key}`}
                        keyboardType={type === 'number' ? 'numeric' : 'default'}
                        onChangeText={(text) => handleDynamicChange(key, text)}
                        value={dynamicFields[key] || ""}
                    />
                </View>
            );
        }

        // 3. TEXTAREA
        if (type === 'textarea' && !isLocationField) {
            return (
                <View key={field.id} className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">{field.field_label || field.label || key}</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base min-h-[100px]"
                        placeholder={field.placeholder || `Enter ${field.field_label || field.label || key}`}
                        multiline
                        textAlignVertical="top"
                        onChangeText={(text) => handleDynamicChange(key, text)}
                        value={dynamicFields[key] || ""}
                    />
                </View>
            );
        }

        if (type === 'select') {
            // Parse options if string
            let options = [];
            try {
                options = typeof field.options === 'string' ? JSON.parse(field.options) : field.options;
            } catch (e) { options = []; }

            return (
                <View key={field.id} className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">{field.field_label || field.label || key}</Text>
                    {/* Simplified Select uses a horizontal scrollview of chips for now */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                        {options.map((opt, idx) => (
                            <TouchableOpacity
                                key={idx}
                                onPress={() => handleDynamicChange(key, opt)}
                                className={`px-4 py-2 rounded-full border ${dynamicFields[key] === opt ? 'bg-orange-600 border-orange-600' : 'bg-white border-gray-300'}`}
                            >
                                <Text className={dynamicFields[key] === opt ? 'text-white' : 'text-gray-700'}>{opt}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            );
        }

        if (type === 'boolean') {
            return (
                <View key={field.id} className="mb-4 flex-row items-center justify-between">
                    <Text className="text-gray-700 font-medium">{field.field_label || field.label || key}</Text>
                    <Switch
                        value={!!dynamicFields[key]}
                        onValueChange={(val) => handleDynamicChange(key, val)}
                        trackColor={{ false: "#767577", true: "#ea580c" }}
                    />
                </View>
            );
        }

        if (type === 'date' && !isLocationField) {
            const dateValue = dynamicFields[key] ? new Date(dynamicFields[key]) : new Date();
            return (
                <View key={field.id} className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">{field.field_label || field.label || key}</Text>
                    <TouchableOpacity
                        onPress={() => setShowDatePicker(prev => ({ ...prev, [key]: true }))}
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3"
                    >
                        <Text className={`text-base ${dynamicFields[key] ? 'text-gray-900' : 'text-gray-400'}`}>
                            {dynamicFields[key] ? dateValue.toDateString() : "mm/dd/yyyy"}
                        </Text>
                    </TouchableOpacity>
                    {showDatePicker[key] && (
                        <DateTimePicker
                            value={dateValue}
                            mode="date"
                            display="default"
                            onChange={(event, date) => handleDynamicDateChange(event, date, key)}
                        />
                    )}
                </View>
            );
        }

        return null;
    };

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
            {/* Header */}
            <View className="px-4 py-3 border-b border-gray-100 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="close" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-lg font-bold">{editMode ? 'Edit Ad' : 'Post an Ad'}</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView className="flex-1 px-5 py-4">

                {/* 1. Category Selection */}
                <Text className="text-gray-500 uppercase text-xs font-bold mb-2">Category</Text>
                <TouchableOpacity
                    onPress={() => setShowCategoryModal(true)}
                    className="flex-row items-center justify-between bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6"
                >
                    <Text className="text-gray-900 font-medium text-lg">
                        {selectedCategory ? selectedCategory.category_name : "Select a Category"}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="gray" />
                </TouchableOpacity>

                {/* 2. Dynamic Fields (matching web app order) */}
                {categoryFields.length > 0 && (
                    <View className="mb-6">
                        <Text className="text-gray-500 uppercase text-xs font-bold mb-4">Additional Details</Text>
                        {categoryFields.map(renderDynamicInput)}
                    </View>
                )}

                {/* 3. Basic Info */}
                <Text className="text-gray-500 uppercase text-xs font-bold mb-4">Basic Details</Text>

                <View className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">Ad Title *</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base"
                        placeholder="e.g. Spacious 2BHK Apartment"
                        onChangeText={(text) => handleStaticChange("title", text)}
                    />
                </View>

                <View className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">Price ($) *</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base"
                        placeholder="0.00"
                        keyboardType="numeric"
                        onChangeText={(text) => handleStaticChange("price", text)}
                    />
                </View>

                <View className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">Location *</Text>
                    <TouchableOpacity
                        onPress={() => {
                            setActiveLocationField(null); // Ensure it's for static basic details
                            setShowMapModal(true);
                        }}
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex-row items-center justify-between"
                    >
                        <View className="flex-row items-center flex-1">
                            <Ionicons name="location-outline" size={20} color="#ea580c" />
                            <Text className={`ml-2 flex-1 ${locationInput ? 'text-gray-900' : 'text-gray-400'}`} numberOfLines={1}>
                                {locationInput || "Select Location"}
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="gray" />
                    </TouchableOpacity>
                    {locationCoords && (
                        <Text className="text-xs text-gray-500 mt-1">
                            Lat: {locationCoords.latitude.toFixed(6)}, Lng: {locationCoords.longitude.toFixed(6)}
                        </Text>
                    )}
                </View>

                <View className="mb-6">
                    <Text className="text-gray-700 font-medium mb-1">Description</Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base min-h-[100px]"
                        placeholder="Describe your ad..."
                        multiline
                        textAlignVertical="top"
                        onChangeText={(text) => handleStaticChange("description", text)}
                    />
                </View>



                {/* 4. Contact Info */}
                <Text className="text-gray-500 uppercase text-xs font-bold mb-4">Contact Info</Text>
                <View className="flex-row gap-4 mb-6">
                    <View className="flex-1">
                        <Text className="text-gray-700 font-medium mb-1">Phone</Text>
                        <TextInput
                            className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base"
                            placeholder="+1 123..."
                            keyboardType="phone-pad"
                            onChangeText={(text) => handleStaticChange("contact_phone", text)}
                        />
                    </View>
                    <View className="flex-1">
                        <Text className="text-gray-700 font-medium mb-1">Email</Text>
                        <TextInput
                            className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base"
                            placeholder="email@example.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            onChangeText={(text) => handleStaticChange("contact_email", text)}
                        />
                    </View>
                </View>

                {/* 5. Images */}
                <Text className="text-gray-500 uppercase text-xs font-bold mb-4">Photos</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-8">
                    <TouchableOpacity
                        onPress={pickImage}
                        className="w-24 h-24 bg-gray-100 rounded-xl items-center justify-center border border-dashed border-gray-400 mr-3"
                    >
                        <Ionicons name="camera-outline" size={32} color="gray" />
                        <Text className="text-xs text-gray-500 mt-1">Add Photo</Text>
                    </TouchableOpacity>

                    {images.map((img, index) => (
                        <View key={index} className="relative mr-3">
                            <Image source={{ uri: img.uri }} className="w-24 h-24 rounded-xl" />
                            <TouchableOpacity
                                onPress={() => removeImage(index)}
                                className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center border-2 border-white"
                            >
                                <Ionicons name="close" size={14} color="white" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </ScrollView>

                {/* Submit Button */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={submitting}
                    className={`p-4 rounded-xl items-center shadow-lg mb-10 ${submitting ? 'bg-gray-400' : 'bg-orange-600'}`}
                >
                    {submitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-lg">Post Ad Now</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>

            {/* Category Modal */}
            <Modal visible={showCategoryModal} animationType="slide" transparent={true}>
                <View className="flex-1 bg-black/50 justify-end">
                    <View className="bg-white rounded-t-2xl h-[70%]">
                        <View className="p-4 border-b border-gray-100 flex-row justify-between items-center">
                            <Text className="text-lg font-bold">Select Category</Text>
                            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                                <Ionicons name="close" size={24} color="gray" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={categories}
                            keyExtractor={item => item.id.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    className="p-4 border-b border-gray-100 flex-row items-center"
                                    onPress={() => {
                                        setSelectedCategory(item);
                                        setShowCategoryModal(false);
                                    }}
                                >
                                    <View className="w-10 h-10 bg-orange-50 rounded-full items-center justify-center mr-3">
                                        <Text className="text-orange-600 font-bold">{item.category_name.charAt(0)}</Text>
                                    </View>
                                    <Text className="text-lg text-gray-800">{item.category_name}</Text>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>



            {/* Map Modal */}
            <MapModal
                visible={showMapModal}
                onClose={() => setShowMapModal(false)}
                onLocationSelect={handleLocationSelect}
            />

        </SafeAreaView>
    );
};

export default AddAdScreen;
