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
            console.error(error);
            const errorMsg = error.response ? JSON.stringify(error.response.data) : error.message;
            Alert.alert("Error", `Failed to post ad: ${errorMsg}`);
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
                    <Text className="text-gray-700 font-medium mb-1">
                        {field.field_label || field.label || key}
                        {field.required ? <Text className="text-red-500"> *</Text> : null}
                    </Text>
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
                    <Text className="text-gray-700 font-medium mb-1">
                        {field.field_label || field.label || key}
                        {field.required ? <Text className="text-red-500"> *</Text> : null}
                    </Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base text-gray-900"
                        placeholder={field.placeholder || `Enter ${field.field_label || field.label || key}`}
                        placeholderTextColor="#9ca3af"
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
                    <Text className="text-gray-700 font-medium mb-1">
                        {field.field_label || field.label || key}
                        {field.required ? <Text className="text-red-500"> *</Text> : null}
                    </Text>
                    <TextInput
                        className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-base min-h-[100px] text-gray-900"
                        placeholder={field.placeholder || `Enter ${field.field_label || field.label || key}`}
                        placeholderTextColor="#9ca3af"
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
                    <Text className="text-gray-700 font-medium mb-1">
                        {field.field_label || field.label || key}
                        {field.required ? <Text className="text-red-500"> *</Text> : null}
                    </Text>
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
                    <Text className="text-gray-700 font-medium mb-1">
                        {field.field_label || field.label || key}
                        {field.required ? <Text className="text-red-500"> *</Text> : null}
                    </Text>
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
                <TouchableOpacity
                    onPress={() => setShowCategoryModal(true)}
                    className="border-b border-gray-200 py-3 mb-4 flex-row items-center justify-between"
                >
                    <Text className={`text-base ${selectedCategory ? 'text-gray-900' : 'text-gray-400'}`}>
                        {selectedCategory ? selectedCategory.category_name : "Select Category"}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="gray" />
                </TouchableOpacity>

                {/* 2. Mandatory Note */}
                <Text className="text-xs text-gray-500 mb-2 italic">Fields marked with <Text className="text-red-500">*</Text> are mandatory.</Text>

                {/* 2. Dynamic Fields */}
                {selectedCategory && categoryFields.length > 0 ? (
                    <View className="mb-4">
                        {categoryFields.map(renderDynamicInput)}
                    </View>
                ) : (
                    <Text className="text-gray-500 text-sm mb-4">No dynamic fields available.</Text>
                )}

                {/* 3. Title */}
                <View className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">Title <Text className="text-red-500">*</Text></Text>
                    <TextInput
                        className="border-b border-gray-200 py-3 text-base text-gray-900"
                        placeholder="e.g. 2BHK Apartment for Rent"
                        placeholderTextColor="#9ca3af"
                        onChangeText={(text) => handleStaticChange("title", text)}
                        value={formData.title}
                    />
                </View>

                {/* 4. Price */}
                <View className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">Price <Text className="text-red-500">*</Text></Text>
                    <TextInput
                        className="border-b border-gray-200 py-3 text-base text-gray-900"
                        placeholder="e.g. 1500"
                        placeholderTextColor="#9ca3af"
                        keyboardType="numeric"
                        onChangeText={(text) => handleStaticChange("price", text)}
                        value={formData.price}
                    />
                </View>

                {/* 5. Location */}
                <View className="mb-4">
                    <Text className="text-gray-700 font-medium mb-1">Location <Text className="text-red-500">*</Text></Text>
                    <TouchableOpacity
                        onPress={() => {
                            setActiveLocationField(null);
                            setShowMapModal(true);
                        }}
                        className="bg-orange-500 self-start px-4 py-2 rounded-md flex-row items-center"
                    >
                        <Ionicons name="location-sharp" size={16} color="white" />
                        <Text className="text-white font-semibold ml-1 text-sm">
                            {locationInput ? locationInput : "Select Location"}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* 6. Description */}
                <View className="mb-6">
                    <Text className="text-gray-700 font-medium mb-1">Description <Text className="text-red-500">*</Text></Text>
                    <TextInput
                        className="border-b border-gray-200 py-3 text-base text-gray-900 min-h-[120px]"
                        placeholder="Describe your ad in detail..."
                        placeholderTextColor="#9ca3af"
                        multiline
                        textAlignVertical="top"
                        onChangeText={(text) => handleStaticChange("description", text)}
                        value={formData.description}
                    />
                </View>

                {/* 7. Upload Images */}
                <Text className="text-orange-500 font-bold text-lg text-center mb-3">Upload Your Images</Text>
                <TouchableOpacity
                    onPress={pickImage}
                    className="border-2 border-dashed border-orange-400 rounded-lg p-8 items-center justify-center mb-4"
                >
                    <Ionicons name="cloud-upload-outline" size={32} color="#f97316" />
                    <Text className="text-gray-400 text-sm mt-2">Tap to browse images</Text>
                </TouchableOpacity>

                {images.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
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
                )}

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
