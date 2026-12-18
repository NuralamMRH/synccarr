const { expo } = require("./app.json");

function parseIdentifierList(value) {
  if (!value) {
    return [];
  }

  return value
    .split(/[\s,;]+/)
    .map((identifier) => identifier.trim())
    .filter(Boolean);
}

const testDeviceIdentifiers = Array.from(
  new Set([
    ...parseIdentifierList(process.env.EXPO_ADMOB_TEST_DEVICE_ID_LIST),
    ...parseIdentifierList(process.env.EXPO_ADMOB_TEST_DEVICE_ID),
  ])
);

const adMobPluginConfig = {
  androidAppId: process.env.EXPO_ADMOB_ANDROID_APP_ID,
  iosAppId: process.env.EXPO_ADMOB_IOS_APP_ID,
  delayAppMeasurementInit: true,
  userTrackingUsageDescription:
    "SyncCarr uses your device identifier to show more relevant ads.",
};

const adMobExtra = {
  androidAppOpenUnitId: process.env.EXPO_ADMOB_ANDROID_APP_OPEN_UNIT_ID ?? null,
  androidNativeUnitId: process.env.EXPO_ADMOB_ANDROID_NATIVE_UNIT_ID ?? null,
  iosAppOpenUnitId: process.env.EXPO_ADMOB_IOS_APP_OPEN_UNIT_ID ?? null,
  iosNativeUnitId: process.env.EXPO_ADMOB_IOS_NATIVE_UNIT_ID ?? null,
  testDeviceIdentifiers,
};

const plugins = (expo.plugins ?? []).filter((plugin) => {
  const name = Array.isArray(plugin) ? plugin[0] : plugin;
  return (
    name !== "react-native-google-mobile-ads" &&
    name !== "expo-build-properties"
  );
});

module.exports = {
  expo: {
    ...expo,
    plugins: [
      ...plugins,
      ["react-native-google-mobile-ads", adMobPluginConfig],
      [
        "expo-build-properties",
        {
          android: {
            extraProguardRules:
              "-keep class com.google.android.gms.internal.consent_sdk.** { *; }",
          },
        },
      ],
    ],
    extra: {
      ...expo.extra,
      admob: adMobExtra,
    },
  },
};
