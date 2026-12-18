import React, { useMemo } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import {
  NativeAdView,
  NativeAsset,
  NativeAssetType,
  NativeMediaView,
  TestIds,
  useNativeAd,
} from "react-native-google-mobile-ads";
import { appleBlue, zincColors } from "@/constants/Colors";
import { useLanguage } from "@/i18n/LanguageContext";
import { getAdUnitIds } from "@/lib/admob";
import { useAds } from "./AdsProvider";

const DEFAULT_MEDIA_ASPECT_RATIO = 1.91;

export default function NativeAdCard() {
  const { adsReady } = useAds();
  const { t } = useLanguage();
  const isDark = useColorScheme() === "dark";
  const configuredUnitId = useMemo(() => getAdUnitIds().native, []);
  const adUnitId = configuredUnitId ?? (__DEV__ ? TestIds.NATIVE : null);
  const { status, nativeAd } = useNativeAd({
    adUnitId,
    autoLoad: adsReady && adUnitId !== null,
  });

  if (status !== "loaded" || !nativeAd) {
    return null;
  }

  const hasMedia =
    Boolean(nativeAd.mediaContent?.hasVideoContent) ||
    (nativeAd.images?.length ?? 0) > 0;
  const rawAspectRatio = nativeAd.mediaContent?.aspectRatio;
  const mediaAspectRatio =
    typeof rawAspectRatio === "number" &&
    Number.isFinite(rawAspectRatio) &&
    rawAspectRatio > 0
      ? rawAspectRatio
      : DEFAULT_MEDIA_ASPECT_RATIO;

  const primaryTextColor = isDark ? "#FFFFFF" : zincColors[900];
  const secondaryTextColor = isDark ? zincColors[400] : zincColors[500];
  const bodyTextColor = isDark ? zincColors[300] : zincColors[600];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? zincColors[900] : "#FFFFFF",
          borderColor: isDark ? zincColors[800] : zincColors[200],
        },
      ]}
    >
      <NativeAdView nativeAd={nativeAd} style={styles.cardContent}>
        <View style={styles.headerRow}>
          {nativeAd.icon ? (
            <NativeAsset assetType={NativeAssetType.ICON}>
              <Image
                source={{ uri: nativeAd.icon.url }}
                style={styles.icon}
                accessibilityIgnoresInvertColors
              />
            </NativeAsset>
          ) : null}
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text
              style={[styles.headline, { color: primaryTextColor }]}
              numberOfLines={2}
            >
              {nativeAd.headline}
            </Text>
          </NativeAsset>
        </View>

        {nativeAd.body ? (
          <NativeAsset assetType={NativeAssetType.BODY}>
            <Text
              style={[styles.body, { color: bodyTextColor }]}
              numberOfLines={3}
            >
              {nativeAd.body}
            </Text>
          </NativeAsset>
        ) : null}

        {hasMedia ? (
          <View style={styles.mediaFrame}>
            <NativeMediaView
              style={[styles.media, { aspectRatio: mediaAspectRatio }]}
              resizeMode="cover"
            />
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <Text style={[styles.sponsored, { color: secondaryTextColor }]}>
            {t("ads.sponsored")}
          </Text>
          <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
            <Text style={styles.cta} numberOfLines={1}>
              {nativeAd.callToAction}
            </Text>
          </NativeAsset>
        </View>
      </NativeAdView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  cardContent: {
    padding: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: zincColors[100],
  },
  headline: {
    flexShrink: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
  mediaFrame: {
    width: "100%",
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: zincColors[100],
  },
  media: {
    width: "100%",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 2,
  },
  sponsored: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  cta: {
    backgroundColor: appleBlue,
    color: "#FFFFFF",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
});
