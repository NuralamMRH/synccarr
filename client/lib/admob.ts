import Constants from "expo-constants";
import { Platform } from "react-native";

type AdmobExtra = {
  androidAppOpenUnitId?: string | null;
  androidNativeUnitId?: string | null;
  iosAppOpenUnitId?: string | null;
  iosNativeUnitId?: string | null;
  testDeviceIdentifiers?: string[];
};

export type AdUnitIds = {
  appOpen: string | null;
  native: string | null;
};

const toUnitId = (value: unknown): string | null => {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const readAdmobExtra = (): AdmobExtra => {
  const extra = Constants.expoConfig?.extra as
    | { admob?: AdmobExtra }
    | undefined;
  return extra?.admob ?? {};
};

export const getAdmobTestDeviceIdentifiers = (): string[] => {
  const identifiers = readAdmobExtra().testDeviceIdentifiers;
  if (!Array.isArray(identifiers)) {
    return [];
  }
  return identifiers.filter(
    (identifier): identifier is string =>
      typeof identifier === "string" && identifier.trim().length > 0
  );
};

export const getAdUnitIds = (): AdUnitIds => {
  const extra = readAdmobExtra();

  if (Platform.OS === "android") {
    return {
      appOpen: toUnitId(extra.androidAppOpenUnitId),
      native: toUnitId(extra.androidNativeUnitId),
    };
  }

  if (Platform.OS === "ios") {
    return {
      appOpen: toUnitId(extra.iosAppOpenUnitId),
      native: toUnitId(extra.iosNativeUnitId),
    };
  }

  return { appOpen: null, native: null };
};
