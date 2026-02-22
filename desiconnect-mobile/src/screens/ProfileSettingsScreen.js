import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, Switch, Modal, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getCurrentUser } from '../api/authApi';

const ProfileSettingsScreen = ({ navigation }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Form state
    const [form, setForm] = useState({
        email: '',
        oldPassword: '',
        newPassword: '',
        hideMobile: false,
        showStatus: true,
        pushNotif: true,
        emailNotif: true,
        adUpdates: true,
        language: 'English',
        darkMode: false,
    });

    const [showLanguageModal, setShowLanguageModal] = useState(false);

    const languages = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada'];

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const currentUser = await getCurrentUser();
            if (!currentUser) {
                Alert.alert("Login Required", "Please log in to view settings.", [
                    { text: "OK", onPress: () => navigation.replace("Login") }
                ]);
                return;
            }
            setUser(currentUser);
            setForm(prev => ({
                ...prev,
                email: currentUser.email || '',
            }));
        } catch (error) {
            console.error('Error loading user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (name, value) => {
        setForm(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSaveSettings = () => {
        // Validate email
        if (form.email && !form.email.includes('@')) {
            Alert.alert('Invalid Email', 'Please enter a valid email address.');
            return;
        }

        // Validate password change
        if (form.newPassword && !form.oldPassword) {
            Alert.alert('Missing Old Password', 'Please enter your old password to change it.');
            return;
        }

        // TODO: API call to save settings
        console.log('Saving settings:', form);
        Alert.alert('Success', 'Settings saved successfully!');
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            'Delete Account',
            'Are you sure you want to delete your account permanently? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        // TODO: API call to delete account
                        Alert.alert('Account Deleted', 'Your account has been deleted.');
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white" edges={['top']}>
            {/* Header */}
            <View className="px-4 py-3 border-b border-gray-100 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="black" />
                </TouchableOpacity>
                <Text className="text-lg font-bold">Settings</Text>
                <TouchableOpacity onPress={handleSaveSettings}>
                    <Text className="text-orange-600 font-semibold">Save</Text>
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-4 py-4">
                {/* Account Settings */}
                <View className="mb-6">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="mail-outline" size={20} color="#ea580c" />
                        <Text className="text-lg font-bold text-gray-900 ml-2">Account Settings</Text>
                    </View>

                    <View className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <Text className="text-gray-700 font-medium mb-2">Email Address</Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg p-3 mb-4"
                            placeholder="email@example.com"
                            value={form.email}
                            onChangeText={(text) => handleChange('email', text)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />

                        <Text className="text-gray-700 font-medium mb-2">Old Password</Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg p-3 mb-4"
                            placeholder="Enter old password"
                            value={form.oldPassword}
                            onChangeText={(text) => handleChange('oldPassword', text)}
                            secureTextEntry
                        />

                        <Text className="text-gray-700 font-medium mb-2">New Password</Text>
                        <TextInput
                            className="bg-white border border-gray-300 rounded-lg p-3"
                            placeholder="Enter new password"
                            value={form.newPassword}
                            onChangeText={(text) => handleChange('newPassword', text)}
                            secureTextEntry
                        />
                    </View>
                </View>

                {/* Notification Settings */}
                <View className="mb-6">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="notifications-outline" size={20} color="#ea580c" />
                        <Text className="text-lg font-bold text-gray-900 ml-2">Notification Settings</Text>
                    </View>

                    <View className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-gray-700">Push Notifications</Text>
                            <Switch
                                value={form.pushNotif}
                                onValueChange={(val) => handleChange('pushNotif', val)}
                                trackColor={{ false: '#d1d5db', true: '#fed7aa' }}
                                thumbColor={form.pushNotif ? '#ea580c' : '#f3f4f6'}
                            />
                        </View>

                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-gray-700">Email Notifications</Text>
                            <Switch
                                value={form.emailNotif}
                                onValueChange={(val) => handleChange('emailNotif', val)}
                                trackColor={{ false: '#d1d5db', true: '#fed7aa' }}
                                thumbColor={form.emailNotif ? '#ea580c' : '#f3f4f6'}
                            />
                        </View>

                        <View className="flex-row justify-between items-center">
                            <Text className="text-gray-700">Ad Approval Updates</Text>
                            <Switch
                                value={form.adUpdates}
                                onValueChange={(val) => handleChange('adUpdates', val)}
                                trackColor={{ false: '#d1d5db', true: '#fed7aa' }}
                                thumbColor={form.adUpdates ? '#ea580c' : '#f3f4f6'}
                            />
                        </View>
                    </View>
                </View>

                {/* Privacy Settings */}
                <View className="mb-6">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="lock-closed-outline" size={20} color="#ea580c" />
                        <Text className="text-lg font-bold text-gray-900 ml-2">Privacy Settings</Text>
                    </View>

                    <View className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-gray-700">Hide Mobile Number</Text>
                            <Switch
                                value={form.hideMobile}
                                onValueChange={(val) => handleChange('hideMobile', val)}
                                trackColor={{ false: '#d1d5db', true: '#fed7aa' }}
                                thumbColor={form.hideMobile ? '#ea580c' : '#f3f4f6'}
                            />
                        </View>

                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-gray-700">Show Online Status</Text>
                            <Switch
                                value={form.showStatus}
                                onValueChange={(val) => handleChange('showStatus', val)}
                                trackColor={{ false: '#d1d5db', true: '#fed7aa' }}
                                thumbColor={form.showStatus ? '#ea580c' : '#f3f4f6'}
                            />
                        </View>

                        <View>
                            <Text className="text-gray-700 font-medium mb-1">Blocked Users</Text>
                            <Text className="text-gray-500 text-sm">No blocked users.</Text>
                        </View>
                    </View>
                </View>

                {/* App Preferences */}
                <View className="mb-6">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="settings-outline" size={20} color="#ea580c" />
                        <Text className="text-lg font-bold text-gray-900 ml-2">App Preferences</Text>
                    </View>

                    <View className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-gray-700">Dark Mode</Text>
                            <Switch
                                value={form.darkMode}
                                onValueChange={(val) => handleChange('darkMode', val)}
                                trackColor={{ false: '#d1d5db', true: '#fed7aa' }}
                                thumbColor={form.darkMode ? '#ea580c' : '#f3f4f6'}
                            />
                        </View>

                        <View>
                            <Text className="text-gray-700 font-medium mb-2">Language</Text>
                            <TouchableOpacity
                                onPress={() => setShowLanguageModal(true)}
                                className="bg-white border border-gray-300 rounded-lg p-3 flex-row justify-between items-center"
                            >
                                <Text className="text-gray-900">{form.language}</Text>
                                <Ionicons name="chevron-down" size={20} color="gray" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Delete Account */}
                <View className="mb-6">
                    <View className="flex-row items-center mb-3">
                        <Ionicons name="warning-outline" size={20} color="#ef4444" />
                        <Text className="text-lg font-bold text-red-600 ml-2">Delete Account</Text>
                    </View>

                    <View className="bg-red-50 rounded-xl p-4 border border-red-200">
                        <Text className="text-red-800 mb-3">
                            This action is permanent and cannot be undone.
                        </Text>
                        <TouchableOpacity
                            onPress={handleDeleteAccount}
                            className="bg-red-600 rounded-lg py-3 items-center"
                        >
                            <Text className="text-white font-bold">Delete My Account</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    onPress={handleSaveSettings}
                    className="bg-orange-600 rounded-xl py-4 items-center mb-6"
                >
                    <Text className="text-white font-bold text-lg">Save All Settings</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Language Selection Modal */}
            <Modal
                visible={showLanguageModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowLanguageModal(false)}
            >
                <View className="flex-1 bg-black/50 justify-end">
                    <View className="bg-white rounded-t-2xl h-[50%]">
                        <View className="p-4 border-b border-gray-100 flex-row justify-between items-center">
                            <Text className="text-lg font-bold">Select Language</Text>
                            <TouchableOpacity onPress={() => setShowLanguageModal(false)}>
                                <Ionicons name="close" size={24} color="gray" />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={languages}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    className="p-4 border-b border-gray-100 flex-row justify-between items-center"
                                    onPress={() => {
                                        handleChange('language', item);
                                        setShowLanguageModal(false);
                                    }}
                                >
                                    <Text className="text-lg text-gray-800">{item}</Text>
                                    {form.language === item && (
                                        <Ionicons name="checkmark" size={24} color="#ea580c" />
                                    )}
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

export default ProfileSettingsScreen;
