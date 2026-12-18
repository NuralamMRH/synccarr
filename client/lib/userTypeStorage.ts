import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export type UserType = "owner" | "driver";

const STORAGE_KEY = "synccarr.userType";

const isUserType = (value: string | null): value is UserType =>
  value === "owner" || value === "driver";

const webStorage = () => {
  try {
    return typeof globalThis !== "undefined" ? globalThis.localStorage : null;
  } catch {
    return null;
  }
};

export const loadUserType = async (): Promise<UserType | null> => {
  try {
    if (Platform.OS === "web") {
      const value = webStorage()?.getItem(STORAGE_KEY) ?? null;
      return isUserType(value) ? value : null;
    }
    const value = await SecureStore.getItemAsync(STORAGE_KEY);
    return isUserType(value) ? value : null;
  } catch {
    return null;
  }
};

export const saveUserType = async (userType: UserType): Promise<void> => {
  try {
    if (Platform.OS === "web") {
      webStorage()?.setItem(STORAGE_KEY, userType);
      return;
    }
    await SecureStore.setItemAsync(STORAGE_KEY, userType);
  } catch {
    // The selection still works for the current session if persistence fails.
  }
};
