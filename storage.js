// storage.js
import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "user";

export const saveUser = async (user) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.log("Error saving user:", error);
  }
};

export const getUser = async () => {
  try {
    const value = await AsyncStorage.getItem(USER_KEY);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.log("Error getting user:", error);
    return null;
  }
};

export const clearUser = async () => {
  try {
    await AsyncStorage.removeItem(USER_KEY);
  } catch (error) {
    console.log("Error clearing user:", error);
  }
};
