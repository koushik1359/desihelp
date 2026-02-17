import axiosInstance from "./axiosInstance";

// ✅ Get all fields for a specific category
export const getFieldsByCategory = async (categoryId) => {
    try {
        const response = await axiosInstance.get(`/categories/${categoryId}/fields`);
        return response.data;
    } catch (error) {
        console.error("Error fetching category fields:", error.message);
        throw error;
    }
};
