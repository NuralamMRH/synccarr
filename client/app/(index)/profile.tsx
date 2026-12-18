import * as Updates from "expo-updates";
import * as Application from "expo-application";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  Alert,
  Image,
  Platform,
  View,
  StyleSheet,
  Share,
  Pressable,
  useColorScheme,
} from "react-native";
import { useEffect, useState, type ReactNode } from "react";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import { IconSymbol } from "@/components/ui/IconSymbol";
import {
  appleBlue,
  appleGreen,
  appleRed,
  zincColors,
} from "@/constants/Colors";
import { useClerk, useUser } from "@clerk/clerk-expo";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUserType } from "@/context/UserTypeContext";
import { formatEntryDate, toISODate } from "@/lib/carMath";
import { getStoreUrl } from "@/lib/storeLinks";

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();
  const { userType, setUserType } = useUserType();
  const isDark = useColorScheme() === "dark";
  const [isUpdating, setIsUpdating] = useState(false);
  const [deleteAccountVisible, setDeleteAccountVisible] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const updatesAvailable = Updates.isEnabled && !__DEV__;
  const { isUpdateAvailable, isUpdatePending } = Updates.useUpdates();

  useEffect(() => {
    if (!updatesAvailable) return;
    Updates.checkForUpdateAsync().catch((error) => {
      console.warn("Update check failed:", error);
    });
  }, [updatesAvailable]);

  useEffect(() => {
    if (updatesAvailable && isUpdatePending) {
      Updates.reloadAsync().catch((error) => {
        console.warn("Update reload failed:", error);
      });
    }
  }, [updatesAvailable, isUpdatePending]);

  const handleUpdate = async () => {
    if (!updatesAvailable) return;
    setIsUpdating(true);
    try {
      await Updates.fetchUpdateAsync();
    } catch (error) {
      Alert.alert(t("common.unknown"), t("auth.error.generic"));
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleShare = async () => {
    try {
      const storeUrl = getStoreUrl();
      const message = storeUrl
        ? `${t("profile.shareMessage")}\n${storeUrl}`
        : t("profile.shareMessage");
      await Share.share(
        Platform.OS === "ios" && storeUrl
          ? { message: t("profile.shareMessage"), url: storeUrl }
          : { message, title: t("profile.shareApp") }
      );
    } catch (error) {
      console.error(error);
    }
  };

  const handleClose = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(index)");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/(auth)");
  };

  const handleDeleteAccount = () => {
    setDeleteAccountVisible(true);
  };

  const handleConfirmDeleteAccount = async () => {
    setIsDeletingAccount(true);
    try {
      await user?.delete();
      setDeleteAccountVisible(false);
      router.replace("/(auth)");
    } catch (error) {
      setDeleteAccountVisible(false);
      Alert.alert(t("common.unknown"), t("auth.deleteAccount"));
      console.error(error);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const email = user?.emailAddresses[0].emailAddress ?? "";
  const version = Application.nativeApplicationVersion ?? "—";
  const channel = Updates.channel || "—";
  const lastUpdate = Updates.createdAt
    ? formatEntryDate(toISODate(new Date(Updates.createdAt)), language)
    : "—";
  const updateId = Updates.updateId || "—";
  const dividerColor = isDark ? zincColors[800] : zincColors[100];
  const mutedColor = isDark ? zincColors[400] : zincColors[500];

  return (
    <>
      <BodyScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.topBar}>
        <ThemedText style={styles.topTitle}>{t("profile.title")}</ThemedText>
        <Pressable
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
          hitSlop={8}
          style={[
            styles.closeButton,
            { backgroundColor: isDark ? zincColors[800] : zincColors[100] },
          ]}
        >
          <IconSymbol
            name="xmark"
            size={20}
            color={isDark ? zincColors[200] : zincColors[700]}
          />
        </Pressable>
      </View>

      <LinearGradient
        colors={
          isDark
            ? (["#1D4ED8", "#0284C7"] as const)
            : (["#007AFF", "#0EA5E9"] as const)
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.profileCard}
      >
        <View pointerEvents="none" style={styles.profileGlow} />
        <View style={styles.profileRow}>
          {user?.imageUrl ? (
            <Image source={{ uri: user.imageUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <ThemedText style={styles.avatarLetter}>
                {(email[0] ?? "?").toUpperCase()}
              </ThemedText>
            </View>
          )}
          <View style={styles.profileInfo}>
            <ThemedText
              style={styles.profileEmail}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {email}
            </ThemedText>
            <ThemedText style={styles.profileJoined}>
              {t("auth.joined", {
                date: user?.createdAt
                  ? formatEntryDate(toISODate(user.createdAt), language)
                  : "",
              })}
            </ThemedText>
          </View>
          <Pressable
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel={t("profile.shareApp")}
            hitSlop={8}
            style={styles.shareButton}
          >
            <IconSymbol
              name="square.and.arrow.up"
              size={20}
              color="#FFFFFF"
            />
          </Pressable>
        </View>
      </LinearGradient>

      <SectionCard title={t("profile.preferencesSection")}>
        <View style={styles.row}>
          <View style={styles.rowLabel}>
            <IconSymbol name="person" size={20} color={appleBlue} />
            <ThemedText type="defaultSemiBold" style={styles.rowTitle}>
              {t("profile.userType")}
            </ThemedText>
          </View>
          <View
            style={[
              styles.segment,
              { backgroundColor: isDark ? zincColors[800] : zincColors[100] },
            ]}
          >
            {(["owner", "driver"] as const).map((type) => {
              const active = userType === type;
              return (
                <Pressable
                  key={type}
                  onPress={() => setUserType(type)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.segmentItem,
                    active && styles.segmentItemActive,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.segmentText,
                      {
                        color: active
                          ? "#FFFFFF"
                          : isDark
                          ? zincColors[300]
                          : zincColors[600],
                      },
                    ]}
                  >
                    {t(type === "owner" ? "common.owner" : "common.driver")}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={[styles.divider, { backgroundColor: dividerColor }]} />
        <View style={styles.row}>
          <View style={styles.rowLabel}>
            <IconSymbol name="globe" size={20} color={appleBlue} />
            <ThemedText type="defaultSemiBold" style={styles.rowTitle}>
              {t("profile.language")}
            </ThemedText>
          </View>
          <View
            style={[
              styles.segment,
              { backgroundColor: isDark ? zincColors[800] : zincColors[100] },
            ]}
          >
            {(["en", "bn"] as const).map((lang) => {
              const active = language === lang;
              return (
                <Pressable
                  key={lang}
                  onPress={() => setLanguage(lang)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.segmentItem,
                    active && styles.segmentItemActive,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.segmentText,
                      {
                        color: active
                          ? "#FFFFFF"
                          : isDark
                          ? zincColors[300]
                          : zincColors[600],
                      },
                    ]}
                  >
                    {t(lang === "en" ? "common.english" : "common.bangla")}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </SectionCard>

      <SectionCard title={t("profile.aboutSection")}>
        <View style={styles.appRow}>
          <LinearGradient
            colors={["#007AFF", "#38BDF8"] as const}
            style={styles.appIcon}
          >
            <ThemedText style={styles.appIconEmoji}>🚗</ThemedText>
          </LinearGradient>
          <View style={styles.appInfo}>
            <ThemedText type="defaultSemiBold" style={styles.appName}>
              {t("common.appName")}
            </ThemedText>
            <ThemedText style={[styles.appTagline, { color: mutedColor }]}>
              {t("profile.appTagline")}
            </ThemedText>
          </View>
          <View
            style={[
              styles.versionPill,
              { backgroundColor: isDark ? zincColors[800] : zincColors[100] },
            ]}
          >
            <ThemedText style={styles.versionPillText}>
              {t("profile.version")} {version}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: dividerColor }]} />
        <DetailRow label={t("profile.channel")} value={channel} />
        <View style={[styles.divider, { backgroundColor: dividerColor }]} />
        <DetailRow label={t("profile.lastUpdate")} value={lastUpdate} />
        <View style={[styles.divider, { backgroundColor: dividerColor }]} />
        <DetailRow
          label={t("profile.updateId")}
          value={updateId}
          small
        />

        {isUpdateAvailable ? (
          <View style={styles.updateAvailableBox}>
            <View style={styles.updateBanner}>
              <View
                style={[styles.statusDot, { backgroundColor: appleGreen }]}
              />
              <ThemedText style={styles.updateBannerText}>
                {t("profile.newUpdate")}
              </ThemedText>
            </View>
            <Button
              variant="outline"
              onPress={handleUpdate}
              loading={isUpdating}
              style={styles.updateButton}
            >
              {t("profile.downloadUpdate")}
            </Button>
          </View>
        ) : (
          <Pressable
            onPress={() =>
              Alert.alert(t("common.done"), t("profile.noUpdates"))
            }
            style={styles.upToDateRow}
          >
            <View
              style={[styles.statusDot, { backgroundColor: appleGreen }]}
            />
            <ThemedText style={styles.upToDateText}>
              {t("profile.noUpdates")}
            </ThemedText>
          </Pressable>
        )}
      </SectionCard>

      <SectionCard title={t("profile.accountSection")}>
        <Pressable
          onPress={handleSignOut}
          style={({ pressed }) => [
            styles.actionRow,
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.actionIcon,
              {
                backgroundColor: isDark
                  ? "rgba(255,59,48,0.14)"
                  : "rgba(255,59,48,0.08)",
              },
            ]}
          >
            <IconSymbol
              name="rectangle.portrait.and.arrow.right"
              size={20}
              color={appleRed}
            />
          </View>
          <ThemedText
            type="defaultSemiBold"
            style={[styles.actionText, { color: appleRed }]}
          >
            {t("auth.signOut")}
          </ThemedText>
        </Pressable>
        <View style={[styles.divider, { backgroundColor: dividerColor }]} />
        <Pressable
          onPress={handleDeleteAccount}
          style={({ pressed }) => [
            styles.actionRow,
            pressed && styles.pressed,
          ]}
        >
          <View
            style={[
              styles.actionIcon,
              { backgroundColor: isDark ? zincColors[800] : zincColors[100] },
            ]}
          >
            <IconSymbol name="trash" size={20} color={mutedColor} />
          </View>
          <ThemedText
            type="defaultSemiBold"
            style={[styles.actionText, { color: mutedColor }]}
          >
            {t("auth.deleteAccount")}
          </ThemedText>
        </Pressable>
      </SectionCard>

        <ThemedText style={[styles.footer, { color: mutedColor }]}>
          {t("common.appName")} · {t("profile.version")} {version}
        </ThemedText>
      </BodyScrollView>
      <ConfirmDeleteModal
        visible={deleteAccountVisible}
        title={t("auth.deleteAccountTitle")}
        message={t("auth.deleteAccountMessage")}
        confirmLabel={t("auth.deleteAccountConfirm")}
        onCancel={() => setDeleteAccountVisible(false)}
        onConfirm={handleConfirmDeleteAccount}
        loading={isDeletingAccount}
      />
    </>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const isDark = useColorScheme() === "dark";
  return (
    <View style={styles.sectionBlock}>
      <ThemedText
        style={[
          styles.sectionLabel,
          { color: isDark ? zincColors[400] : zincColors[500] },
        ]}
      >
        {title}
      </ThemedText>
      <View
        style={[
          styles.sectionCard,
          {
            backgroundColor: isDark ? zincColors[900] : "#FFFFFF",
            borderColor: isDark ? zincColors[800] : zincColors[200],
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function DetailRow({
  label,
  value,
  small = false,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  const isDark = useColorScheme() === "dark";
  return (
    <View style={styles.detailRow}>
      <ThemedText type="defaultSemiBold" style={styles.detailLabel}>
        {label}
      </ThemedText>
      <ThemedText
        style={[
          styles.detailValue,
          {
            color: isDark ? zincColors[400] : zincColors[500],
            fontSize: small ? 11 : 13,
          },
        ]}
        numberOfLines={small ? 1 : undefined}
        ellipsizeMode="middle"
      >
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 18,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800",
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  profileCard: {
    borderRadius: 22,
    padding: 18,
    overflow: "hidden",
    shadowColor: "#007AFF",
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  profileGlow: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.10)",
    top: -65,
    right: -40,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.32)",
  },
  avatarFallback: {
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: {
    color: "#FFFFFF",
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800",
  },
  profileInfo: {
    flex: 1,
    gap: 3,
  },
  profileEmail: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 21,
    fontWeight: "700",
  },
  profileJoined: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 12,
    lineHeight: 17,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  sectionBlock: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginLeft: 4,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    gap: 12,
  },
  rowLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  rowTitle: {
    fontSize: 15,
    lineHeight: 20,
  },
  segment: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 12,
    gap: 2,
  },
  segmentItem: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  segmentItemActive: {
    backgroundColor: appleBlue,
  },
  segmentText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  appRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  appIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  appIconEmoji: {
    fontSize: 22,
    lineHeight: 28,
  },
  appInfo: {
    flex: 1,
    gap: 1,
  },
  appName: {
    fontSize: 16,
    lineHeight: 21,
  },
  appTagline: {
    fontSize: 12,
    lineHeight: 16,
  },
  versionPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  versionPillText: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
    gap: 12,
  },
  detailLabel: {
    fontSize: 14,
    lineHeight: 19,
  },
  detailValue: {
    flex: 1,
    textAlign: "right",
    lineHeight: 18,
  },
  updateAvailableBox: {
    paddingBottom: 12,
    paddingTop: 4,
    gap: 8,
  },
  updateBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  updateBannerText: {
    color: appleGreen,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  updateButton: {
    borderRadius: 12,
  },
  upToDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingBottom: 12,
    paddingTop: 8,
  },
  upToDateText: {
    color: appleGreen,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.6,
  },
  footer: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },
});
