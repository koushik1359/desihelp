import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getAdsByUser, deleteAd } from '../api/adApi';
import { getCurrentUser } from '../api/authApi';
import ENV from '../Config';

const MyAdsScreen = ({ navigation }) => {
    const [user, setUser] = useState(null);
    const [ads, setAds] = useState([]);
    const [filteredAds, setFilteredAds] = useState([]);
    const [filterType, setFilterType] = useState('all');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadUserAndAds();
    }, []);

    const loadUserAndAds = async () => {
        try {
            const currentUser = await getCurrentUser();
            if (!currentUser) {
                Alert.alert("Login Required", "Please log in to view your ads.", [
                    { text: "OK", onPress: () => navigation.replace("Login") }
                ]);
                return;
            }
            setUser(currentUser);
            await fetchUserAds(currentUser.id);
        } catch (error) {
            console.error('Error loading user:', error);
            Alert.alert('Error', 'Failed to load user data');
        } finally {
            setLoading(false);
        }
    };

    const fetchUserAds = async (userId) => {
        try {
            const response = await getAdsByUser(userId);
            const userAds = response.data || [];
            setAds(userAds);
            filterAds('all', userAds);
        } catch (error) {
            console.error('Error fetching ads:', error);
            Alert.alert('Error', 'Failed to load your ads');
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        if (user) {
            await fetchUserAds(user.id);
        }
        setRefreshing(false);
    };

    const filterAds = (type, adsToFilter = ads) => {
        setFilterType(type);
        if (type === 'all') {
            setFilteredAds(adsToFilter);
        } else {
            setFilteredAds(adsToFilter.filter(ad => ad.status === type));
        }
    };

    const handleDeleteAd = (adId, adTitle) => {
        Alert.alert(
            'Delete Ad',
            `Are you sure you want to delete "${adTitle}"? This action cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteAd(adId);
                            // Remove from local state
                            const updatedAds = ads.filter(ad => ad.id !== adId);
                            setAds(updatedAds);
                            filterAds(filterType, updatedAds);
                            Alert.alert('Success', 'Ad deleted successfully');
                        } catch (error) {
                            console.error('Error deleting ad:', error);
                            Alert.alert('Error', 'Failed to delete ad');
                        }
                    }
                }
            ]
        );
    };

    const handleEditAd = (ad) => {
        // Navigate to AddAdScreen in edit mode
        navigation.navigate('AddAd', { editMode: true, adData: ad });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved':
            case 'active':
                return 'bg-green-100 border-green-500';
            case 'pending':
                return 'bg-orange-100 border-orange-500';
            case 'rejected':
                return 'bg-red-100 border-red-500';
            default:
                return 'bg-gray-100 border-gray-500';
        }
    };

    const getStatusTextColor = (status) => {
        switch (status) {
            case 'approved':
            case 'active':
                return 'text-green-700';
            case 'pending':
                return 'text-orange-700';
            case 'rejected':
                return 'text-red-700';
            default:
                return 'text-gray-700';
        }
    };

    const renderAd = ({ item }) => {
        // Get first image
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
                className="flex-1 m-2 bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100"
                onPress={() => navigation.navigate('AdDetails', { adId: item.id })}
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
                    <View className={`absolute top-2 right-2 px-2 py-1 rounded-full border ${getStatusColor(item.status)}`}>
                        <Text className={`text-xs font-bold ${getStatusTextColor(item.status)}`}>
                            {item.status?.toUpperCase() || 'UNKNOWN'}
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

                    {/* Action Buttons */}
                    <View className="flex-row gap-2 mt-3">
                        <TouchableOpacity
                            onPress={() => handleEditAd(item)}
                            className="flex-1 bg-orange-600 rounded-lg py-2 items-center"
                        >
                            <Text className="text-white font-semibold text-sm">Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => handleDeleteAd(item.id, item.title)}
                            className="flex-1 bg-red-600 rounded-lg py-2 items-center"
                        >
                            <Text className="text-white font-semibold text-sm">Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const filterButtons = [
        { key: 'all', label: 'All' },
        { key: 'approved', label: 'Approved' },
        { key: 'pending', label: 'Pending' },
        { key: 'rejected', label: 'Rejected' },
    ];

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-gray-50" edges={['left', 'right']}>
            {/* Header */}
            <View className="px-4 py-3 flex-row items-center bg-white border-b border-gray-100">
                <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 mr-2">
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-xl font-bold flex-1">My Ads</Text>
            </View>

            {/* Filter Tabs */}
            <View className="bg-white border-b border-gray-100 px-4 py-3">
                <View className="flex-row gap-2">
                    {filterButtons.map((btn) => (
                        <TouchableOpacity
                            key={btn.key}
                            onPress={() => filterAds(btn.key)}
                            className={`px-4 py-2 rounded-full border ${filterType === btn.key
                                ? 'bg-orange-600 border-orange-600'
                                : 'bg-white border-gray-300'
                                }`}
                        >
                            <Text
                                className={`font-semibold ${filterType === btn.key ? 'text-white' : 'text-gray-700'
                                    }`}
                            >
                                {btn.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Ads List */}
            <FlatList
                data={filteredAds}
                renderItem={renderAd}
                keyExtractor={(item) => item.id?.toString()}
                numColumns={2}
                contentContainerStyle={{ padding: 8 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ea580c']} />
                }
                ListEmptyComponent={
                    <View className="flex-1 items-center justify-center mt-20">
                        <Ionicons name="albums-outline" size={64} color="#d1d5db" />
                        <Text className="text-gray-500 mt-4 text-lg text-center px-10">
                            {filterType === 'all'
                                ? "You haven't posted any ads yet."
                                : `No ${filterType} ads found.`}
                        </Text>
                        {filterType === 'all' && (
                            <TouchableOpacity
                                onPress={() => navigation.navigate('AddAd')}
                                className="mt-4 bg-orange-600 px-6 py-3 rounded-lg"
                            >
                                <Text className="text-white font-bold">Post Your First Ad</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                }
            />
        </SafeAreaView>
    );
};

export default MyAdsScreen;
