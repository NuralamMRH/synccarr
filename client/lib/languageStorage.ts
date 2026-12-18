import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { Language } from "@/i18n/types";

const STORAGE_KEY = "synccarr.language";

const isLanguage = (value: string | null): value is Language =>
  value === "en" || value === "bn";

const webStorage = () => {
  try {
    return typeof globalThis !== "undefined" ? globalThis.localStorage : null;
  } catch {
    return null;
  }
};

export const loadLanguage = async (): Promise<Language | null> => {
  try {
    if (Platform.OS === "web") {
      const value = webStorage()?.getItem(STORAGE_KEY) ?? null;
      return isLanguage(value) ? value : null;
    }
    const value = await SecureStore.getItemAsync(STORAGE_KEY);
    return isLanguage(value) ? value : null;
  } catch {
    return null;
  }
};

export const saveLanguage = async (language: Language): Promise<void> => {
  try {
    if (Platform.OS === "web") {
      webStorage()?.setItem(STORAGE_KEY, language);
      return;
    }
    await SecureStore.setItemAsync(STORAGE_KEY, language);
  } catch {
    // Language still works for the current session if persistence fails.
  }
};
