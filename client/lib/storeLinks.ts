import { Platform } from "react-native";

const DEFAULT_PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.rancoded.synccarr";

export const getStoreUrl = () => {
  if (Platform.OS === "ios") {
    return process.env.EXPO_PUBLIC_APP_STORE_URL?.trim() || "";
  }
  return (
    process.env.EXPO_PUBLIC_PLAY_STORE_URL?.trim() || DEFAULT_PLAY_STORE_URL
  );
};
