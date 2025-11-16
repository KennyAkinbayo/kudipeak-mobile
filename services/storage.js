import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

const isNative = Platform.OS === "ios" || Platform.OS === "android";

export async function setItem(key, value) {
  if (isNative) return SecureStore.setItemAsync(key, value);
  return AsyncStorage.setItem(key, value); // web fallback
}
export async function getItem(key) {
  if (isNative) return SecureStore.getItemAsync(key);
  return AsyncStorage.getItem(key);
}
export async function deleteItem(key) {
  if (isNative) return SecureStore.deleteItemAsync(key);
  return AsyncStorage.removeItem(key);
}
