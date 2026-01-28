import axiosInstance from "./axiosInstance"; // make sure you already have baseURL set

// ✅ Create new Ad (with images and data)
export const createAd = async (adData, images) => {
  console.log(adData);
  
  try {
    const formData = new FormData();


    // Append all basic fields
    for (const key in adData) {
      if (adData[key] !== undefined && adData[key] !== null) {
        formData.append(key, adData[key]);
      }
    }

    // Add folder name if you want to save images in specific folder
    formData.append("folder", "ads");

    // Add images (multiple files)
    if (images?.length > 0) {
      images.forEach((img) => {
        formData.append("images", img.file);
      });
    }

    // Send request
    const res = await axiosInstance.post("/adds", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  } catch (error) {
    console.error("Error creating ad:", error);
    throw error;
  }
};

// ✅ Update Ad
export const updateAd = async (id, formData) => {
  try {
    const res = await axiosInstance.put(`/ads/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error) {
    console.error("Error updating ad:", error);
    throw error;
  }
};

// ✅ Delete Ad
export const deleteAd = async (id) => {
  try {
    const res = await axiosInstance.delete(`/adds/${id}`);
    return res.data;
  } catch (error) {
    console.error("Error deleting ad:", error);
    throw error;
  }
};

// ✅ Get All Ads (supports filters via query params)
export const getAllAds = async (filters = {}) => {
  try {
    const query = new URLSearchParams(filters).toString();
    const res = await axiosInstance.get(`/adds/all/filters?${query}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching all ads:", error);
    throw error;
  }
};



export const getPendingAds = async (filters = {}) => {
  try {
    const query = new URLSearchParams(filters).toString();
    const res = await axiosInstance.get(`/adds/pending/filters?${query}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching pending ads:", error);
    throw error;
  }
};

export const updateAdStatus = async (adId, status) => {
  try {
    const res = await axiosInstance.put(`/adds/status/${adId}`, { status });
    return res.data;
  } catch (error) {
    console.error("Error updating ad status:", error);
    throw error;
  }
};

// ✅ Get Ads by Category
export const getAdsByCategory = async (category_id, filters = {}) => {
  console.log("Filters", filters);
  
  
    
  try {
    const query = new URLSearchParams(filters);

    // From location
    if (filters.from_location) {
      query.append("from_lat", filters.from_location.lat);
      query.append("from_lng", filters.from_location.lng);
    }

    // To location
    if (filters.to_location) {
      query.append("to_lat", filters.to_location.lat);
      query.append("to_lng", filters.to_location.lng);
    }

    console.log(query);
    
    const res = await axiosInstance.get(`/adds/category/${category_id}?${query.toString()}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching ads by category:", error);
    throw error;
  }
};

export const getAdDetailsById = async (adId) => {
  try {
    const res = await axiosInstance.get(`/adds/adDetails/${adId}`);
    return res.data;
  }
  catch (error) {
    console.error("Error fetching ad details:", error);
    throw error;
  }
};

// ✅ Get Ads by User
export const getAdsByUser = async (user_id, filters = {}) => {
  try {
    const query = new URLSearchParams(filters).toString();
    const res = await axiosInstance.get(`/adds/users/${user_id}?${query}`);
    return res.data;
  } catch (error) {
    console.error("Error fetching ads by user:", error);
    throw error;
  }
};
