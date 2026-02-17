import axiosInstance from "./axiosInstance";

// Get all categories
export const getAllCategories = async () => {
    try {
        console.log("📥 Fetching categories...");
        const response = await axiosInstance.get("/categories");
        console.log("✅ Categories fetched:", response.data.count, "items");
        // Backend returns { success: true, count: X, data: [...] }
        return response.data.data || [];
    } catch (error) {
        console.error("❌ Error fetching categories:", error.message);
        throw error;
    }
};

// Get dynamic filters for a category
export const getCategoryFilters = async (categoryId) => {
    try {
        const response = await axiosInstance.get(`/categories/filters/${categoryId}`);
        return response.data.data || { common_filters: {}, filters: [] };
    } catch (error) {
        console.error("❌ Error fetching category filters:", error.message);
        return { common_filters: {}, filters: [] };
    }
};
