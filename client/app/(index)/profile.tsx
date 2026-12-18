import * as Updates from "expo-updates";
import * as Application from "expo-application";
import { useRouter } from "expo-router";
import {
  Alert,
  Image,
  View,
  StyleSheet,
  Share,
  Pressable,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { BodyScrollView } from "@/components/ui/BodyScrollView";
import Button from "@/components/ui/button";
import { appleBlue, appleGreen, appleRed } from "@/constants/Colors";
import { useClerk, useUser } from "@clerk/clerk-expo";
import { useEffect } from "react";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { useLanguage } from "@/i18n/LanguageContext";
import { formatEntryDate, toISODate } from "@/lib/carMath";

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();

  const { isUpdateAvailable, isUpdatePending } = Updates.useUpdates();

  useEffect(() => {
    Updates.checkForUpdateAsync();
  }, []);

  useEffect(() => {
    if (isUpdatePending) {
      Updates.reloadAsync();
    }
  }, [isUpdatePending]);

  const handleUpdate = async () => {
    try {
      await Updates.fetchUpdateAsync();
    } catch (error) {
      Alert.alert(
        t("profile.newUpdate"),
        t("profile.downloadUpdate")
      );
      console.error(error);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: t("profile.shareMessage"),
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/(auth)");
  };

  const handleDeleteAccount = async () => {
    try {
      Alert.alert(
        t("auth.deleteAccountTitle"),
        t("auth.deleteAccountMessage"),
        [
          {
            text: t("common.cancel"),
            style: "cancel",
          },
          {
            text: t("auth.deleteAccountConfirm"),
            onPress: async () => {
              await user?.delete();
              router.replace("/(auth)");
            },
            style: "destructive",
          },
        ]
      );
    } catch (error) {
      Alert.alert(t("common.unknown"), t("auth.deleteAccount"));
      console.error(error);
    }
  };

  return (
    <BodyScrollView contentContainerStyle={styles.container}>
      <View>
        <View style={styles.header}>
          {user?.imageUrl ? (
            <Image
              source={{ uri: user.imageUrl }}
              style={styles.profileImage}
            />
          ) : null}
          <View style={styles.userInfo}>
            <ThemedText type="defaultSemiBold" style={styles.email}>
              {user?.emailAddresses[0].emailAddress}
            </ThemedText>
            <ThemedText style={styles.joinDate}>
              {t("auth.joined", {
                date: user?.createdAt
                  ? formatEntryDate(toISODate(user.createdAt), language)
                  : "",
              })}
            </ThemedText>
          </View>
        </View>
        <View style={styles.actionButtons}>
          <Pressable onPress={handleShare} style={styles.actionButton}>
            <IconSymbol name="square.and.arrow.up" color={appleBlue} />
            <ThemedText type="defaultSemiBold" style={{ color: appleBlue }}>
              {t("profile.shareApp")}
            </ThemedText>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.infoRow}>
          <ThemedText type="defaultSemiBold">
            {t("profile.language")}
          </ThemedText>
          <View style={styles.languageButtons}>
            <Button
              size="sm"
              variant={language === "en" ? "filled" : "ghost"}
              onPress={() => setLanguage("en")}
            >
              {t("common.english")}
            </Button>
            <Button
              size="sm"
              variant={language === "bn" ? "filled" : "ghost"}
              onPress={() => setLanguage("bn")}
            >
              {t("common.bangla")}
            </Button>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="defaultSemiBold" style={styles.appTitle}>
          {t("common.appName")}
        </ThemedText>
        <ThemedText type="default" style={styles.version}>
          {t("profile.version")} {Application.nativeApplicationVersion}
        </ThemedText>
      </View>

      <View style={styles.section}>
        <View style={styles.infoRow}>
          <ThemedText type="defaultSemiBold">
            {t("profile.channel")}
          </ThemedText>
          <ThemedText type="defaultSemiBold">{Updates.channel}</ThemedText>
        </View>

        <View style={styles.infoRow}>
          <ThemedText type="defaultSemiBold">
            {t("profile.lastUpdate")}
          </ThemedText>
          <ThemedText type="default">
            {Updates.createdAt
              ? formatEntryDate(toISODate(new Date(Updates.createdAt)), language)
              : ""}
          </ThemedText>
        </View>

        <View style={styles.infoRow}>
          <ThemedText type="defaultSemiBold">
            {t("profile.updateId")}
          </ThemedText>
          <ThemedText type="default" style={{ fontSize: 10 }}>
            {Updates.updateId}
          </ThemedText>
        </View>
        {isUpdateAvailable ? (
          <View>
            <ThemedText type="defaultSemiBold" style={styles.updateText}>
              {t("profile.newUpdate")}
            </ThemedText>
            <Button variant="ghost" onPress={handleUpdate}>
              {t("profile.downloadUpdate")}
            </Button>
          </View>
        ) : (
          <Button
            variant="ghost"
            onPress={() =>
              Alert.alert(t("common.done"), t("profile.noUpdates"))
            }
            textStyle={{ color: appleGreen }}
          >
            {t("profile.noUpdates")}
          </Button>
        )}
      </View>

      <Button
        onPress={handleSignOut}
        variant="ghost"
        textStyle={{ color: appleRed }}
      >
        {t("auth.signOut")}
      </Button>

      <Button
        onPress={handleDeleteAccount}
        variant="ghost"
        textStyle={{ color: "gray" }}
      >
        {t("auth.deleteAccount")}
      </Button>
    </BodyScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 32,
    gap: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  email: {
    fontSize: 18,
    marginBottom: 4,
  },
  joinDate: {
    opacity: 0.7,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 16,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  section: {
    backgroundColor: "rgba(150, 150, 150, 0.1)",
    borderRadius: 12,
    padding: 16,
    paddingVertical: 8,
  },
  appTitle: {
    textAlign: "center",
  },
  version: {
    textAlign: "center",
    opacity: 0.7,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    gap: 12,
  },
  languageButtons: {
    flexDirection: "row",
    gap: 4,
  },
  updateText: {
    color: "#34C759",
  },
});
