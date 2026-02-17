import axiosInstance from "./axiosInstance";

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
        const formData = new FormData();

        // Append all basic fields
        for (const key in adData) {
            if (adData[key] !== undefined && adData[key] !== null) {
                // If it's the 'fields' object (JSON string), append directly
                if (key === 'fields') {
                    formData.append(key, adData[key]);
                } else {
                    formData.append(key, String(adData[key]));
                }
            }
        }

        // Add folder name
        formData.append("folder", "ads");

        // Add images (multiple files)
        if (images?.length > 0) {
            images.forEach((img, index) => {
                const file = {
                    uri: img.uri,
                    name: img.fileName || `image_${index}.jpg`,
                    type: img.type || 'image/jpeg',
                };
                formData.append("images", file);
            });
        }

        console.log("📤 Submitting Ad Data...", formData);

        const response = await axiosInstance.post("/adds", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

        return response.data;
    } catch (error) {
        console.error("❌ Error creating ad:", error);
        // Log detailed server error if available
        if (error.response) {
            console.error("Server Error Data:", error.response.data);
        }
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
        const formData = new FormData();

        // Append all basic fields
        for (const key in adData) {
            if (adData[key] !== undefined && adData[key] !== null) {
                if (key === 'fields') {
                    formData.append(key, adData[key]);
                } else {
                    formData.append(key, String(adData[key]));
                }
            }
        }

        // Add folder name
        formData.append("folder", "ads");

        // Add new images if provided
        if (images?.length > 0) {
            images.forEach((img, index) => {
                const file = {
                    uri: img.uri,
                    name: img.fileName || `image_${index}.jpg`,
                    type: img.type || 'image/jpeg',
                };
                formData.append("images", file);
            });
        }

        console.log(`📤 Updating ad ${adId}...`);

        const response = await axiosInstance.put(`/adds/${adId}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });

        return response.data;
    } catch (error) {
        console.error("❌ Error updating ad:", error);
        if (error.response) {
            console.error("Server Error Data:", error.response.data);
        }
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
