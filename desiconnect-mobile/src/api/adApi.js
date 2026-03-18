import axiosInstance from "./axiosInstance";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import envVars from "../Config";

// Get ads by category
export const getAdsByCategory = async (categoryId) => {
    try {
        console.log(`📥 Fetching ads for category ${categoryId}...`);
        const response = await axiosInstance.get(`/adds/category/${categoryId}`);
        console.log("✅ Ads fetched:", response.data.count, "items");
        return response.data.data || [];
    } catch (error) {
        console.error("❌ Error fetching ads:", error.message);
        throw error;
    }
};

// Get details of a specific ad
export const getAdDetails = async (adId) => {
    try {
        const response = await axiosInstance.get(`/adds/adDetails/${adId}`);
        return response.data.data;
    } catch (error) {
        console.error("❌ Error fetching ad details:", error.message);
        throw error;
    }
};

// Create new Ad (with images and data)
export const createAd = async (adData, images) => {
    try {
        console.log("📤 Submitting Ad Data...", { adData, imageCount: images?.length || 0 });

        const token = await SecureStore.getItemAsync("jwtToken");

        // 🟢 If NO images, completely bypass FormData bug by sending pure JSON
        if (!images || images.length === 0) {
            const jsonPayload = {
                ...adData,
                folder: "ads"
            };

            const response = await fetch(`${envVars.apiUrl}adds`, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(jsonPayload),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to create ad');
            return data;
        }

        // 🟡 If IMAGES exist, try strict native fetch with Blobs for FormData
        const formData = new FormData();
        for (const key in adData) {
            if (adData[key] !== undefined && adData[key] !== null) {
                if (key === 'fields') {
                    formData.append(key, adData[key]);
                } else {
                    formData.append(key, String(adData[key]));
                }
            }
        }
        formData.append("folder", "ads");

        for (let index = 0; index < images.length; index++) {
            const img = images[index];
            let derivedName = img.fileName || img.name;
            if (!derivedName) {
                const uriParts = img.uri.split('/');
                derivedName = uriParts[uriParts.length - 1];
            }
            if (!derivedName || !derivedName.includes('.')) {
                derivedName = `image_${index}_${Date.now()}.jpg`;
            }

            try {
                // Fetch the local file URI into a memory blob to bypass Android Expo FormData bugs
                const fileRes = await fetch(img.uri);
                const blob = await fileRes.blob();

                // Polyfill for File object in RN FormData
                formData.append("images", {
                    name: derivedName,
                    type: img.mimeType || img.type || 'image/jpeg',
                    uri: Platform.OS === 'android' ? img.uri : img.uri.replace('file://', '')
                });
            } catch (blobErr) {
                console.error("Blob conversion failed, using direct object", blobErr);
                formData.append("images", {
                    name: derivedName,
                    type: img.mimeType || img.type || 'image/jpeg',
                    uri: Platform.OS === 'android' ? img.uri : img.uri.replace('file://', '')
                });
            }
        }

        console.log("📤 Finalizing upload with fetch...");

        // Fire native fetch with multipart payload
        const response = await fetch(`${envVars.apiUrl}adds`, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: formData,
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create ad');
        return data;
    } catch (error) {
        console.error("❌ Error creating ad:", error);
        throw error;
    }
};

// Search ads (by category and filters)
export const searchAds = async (categoryId, filters = {}) => {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `/adds/category/${categoryId}?${queryParams}`;
        console.log(`🔍 Searching ads in category ${categoryId}: ${url}`);

        const response = await axiosInstance.get(url);
        return response.data.data || [];
    } catch (error) {
        console.error("❌ Error searching ads:", error.message);
        throw error;
    }
};

// Get Ads by User
export const getAdsByUser = async (userId, page = 1, limit = 100) => {
    try {
        console.log(`📥 Fetching ads for user ${userId}...`);
        const response = await axiosInstance.get(`/adds/users/${userId}?page=${page}&limit=${limit}`);
        return response.data;
    } catch (error) {
        console.error("❌ Error fetching user ads:", error.message);
        throw error;
    }
};

// Update Ad
export const updateAd = async (adId, adData, images) => {
    try {
        console.log(`📤 Updating ad ${adId}...`, { adData, imageCount: images?.length || 0 });

        const token = await SecureStore.getItemAsync("jwtToken");

        // 🟢 If NO images, completely bypass FormData bug by sending pure JSON
        if (!images || images.length === 0) {
            const jsonPayload = {
                ...adData,
                folder: "ads"
            };

            const response = await fetch(`${envVars.apiUrl}adds/${adId}`, {
                method: 'PUT',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(jsonPayload),
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Failed to update ad');
            return data;
        }

        // 🟡 If IMAGES exist, try strict native fetch with Blobs for FormData
        const formData = new FormData();
        for (const key in adData) {
            if (adData[key] !== undefined && adData[key] !== null) {
                if (key === 'fields') {
                    formData.append(key, adData[key]);
                } else {
                    formData.append(key, String(adData[key]));
                }
            }
        }
        formData.append("folder", "ads");

        for (let index = 0; index < images.length; index++) {
            const img = images[index];
            let derivedName = img.fileName || img.name;
            if (!derivedName) {
                const uriParts = img.uri.split('/');
                derivedName = uriParts[uriParts.length - 1];
            }
            if (!derivedName || !derivedName.includes('.')) {
                derivedName = `image_${index}_${Date.now()}.jpg`;
            }

            try {
                // Fetch the local file URI into a memory blob to bypass Android Expo FormData bugs
                const fileRes = await fetch(img.uri);
                const blob = await fileRes.blob();

                // Polyfill for File object in RN FormData
                formData.append("images", {
                    name: derivedName,
                    type: img.mimeType || img.type || 'image/jpeg',
                    uri: Platform.OS === 'android' ? img.uri : img.uri.replace('file://', '')
                });
            } catch (blobErr) {
                console.error("Blob conversion failed, using direct object", blobErr);
                formData.append("images", {
                    name: derivedName,
                    type: img.mimeType || img.type || 'image/jpeg',
                    uri: Platform.OS === 'android' ? img.uri : img.uri.replace('file://', '')
                });
            }
        }

        console.log(`📤 Finalizing update for ad ${adId} with fetch...`);

        const response = await fetch(`${envVars.apiUrl}adds/${adId}`, {
            method: 'PUT',
            headers: {
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: formData,
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update ad');
        return data;
    } catch (error) {
        console.error("❌ Error updating ad:", error);
        throw error;
    }
};

// Delete Ad
export const deleteAd = async (adId) => {
    try {
        console.log(`🗑️ Deleting ad ${adId}...`);
        const response = await axiosInstance.delete(`/adds/${adId}`);
        console.log("✅ Ad deleted successfully");
        return response.data;
    } catch (error) {
        console.error("❌ Error deleting ad:", error.message);
        throw error;
    }
};
