import React from "react";
import * as Haptics from "expo-haptics";
import { Link } from "expo-router";
import { Pressable, StyleSheet, View, useColorScheme } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  configureReanimatedLogger,
  FadeIn,
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import Reanimated from "react-native-reanimated";
import {
  appleRed,
  expenseRed,
  incomeGreen,
  zincColors,
} from "@/constants/Colors";
import { useDelCarCallback } from "@/stores/CarsStore";
import {
  useCarCollaboratorNicknames,
  useCarEntryCount,
  useCarTotals,
  useCarValue,
} from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUserType } from "@/context/UserTypeContext";
import { formatAmount, formatTk } from "@/lib/carMath";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { IconCircle } from "./IconCircle";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";

configureReanimatedLogger({ strict: false });

const RIGHT_ACTION_WIDTH = 96;

export default function CarListItem({ carId }: { carId: string }) {
  const { t, language } = useLanguage();
  const { userType } = useUserType();
  const isDark = useColorScheme() === "dark";
  const [deletePromptVisible, setDeletePromptVisible] = React.useState(false);
  const [name] = useCarValue(carId, "name");
  const [emoji] = useCarValue(carId, "emoji");
  const [color] = useCarValue(carId, "color");
  const entryCount = useCarEntryCount(carId);
  const userNicknames = useCarCollaboratorNicknames(carId);
  const totals = useCarTotals(carId);
  const displayedIncome =
    userType === "driver" ? totals.driverIncome : totals.actualIncome;

  const deleteCallback = useDelCarCallback(carId);

  const countLabel =
    entryCount === 1
      ? t("common.entryCountOne")
      : t("common.entriesCount", {
          count: formatAmount(entryCount, language, 0),
        });

  const handleConfirmDelete = () => {
    setDeletePromptVisible(false);
    if (process.env.EXPO_OS === "ios") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    deleteCallback();
  };

  const RightAction = (
    prog: SharedValue<number>,
    drag: SharedValue<number>,
    swipeableMethods: { close: () => void }
  ) => {
    const styleAnimation = useAnimatedStyle(() => ({
      transform: [{ translateX: drag.value + RIGHT_ACTION_WIDTH }],
    }));

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("home.deleteCar")}
        onPress={() => {
          swipeableMethods.close();
          setDeletePromptVisible(true);
        }}
      >
        <Reanimated.View style={[styleAnimation, styles.rightAction]}>
          <IconSymbol name="trash.fill" size={24} color="white" />
        </Reanimated.View>
      </Pressable>
    );
  };

  return (
    <Animated.View entering={FadeIn} style={styles.cardWrapper}>
      <ReanimatedSwipeable
        key={carId}
        friction={2}
        enableTrackpadTwoFingerGesture
        rightThreshold={40}
        renderRightActions={RightAction}
        overshootRight={false}
        containerStyle={styles.swipeContainer}
      >
        <Link href={{ pathname: "/car/[carId]", params: { carId } }}>
          <View
            style={[
              styles.swipeable,
              {
                backgroundColor: isDark ? zincColors[900] : "#FFFFFF",
                borderColor: isDark ? zincColors[800] : zincColors[200],
              },
            ]}
          >
            <View style={styles.leftContent}>
              <IconCircle
                emoji={emoji || "🚗"}
                backgroundColor={color}
                size={52}
                style={{ borderRadius: 16 }}
              />
              <View style={styles.textContent}>
                <ThemedText
                  type="defaultSemiBold"
                  numberOfLines={1}
                  style={styles.carName}
                >
                  {name || t("common.unknown")}
                </ThemedText>
                <ThemedText
                  style={[
                    styles.entryCount,
                    { color: isDark ? zincColors[400] : zincColors[500] },
                  ]}
                >
                  {countLabel}
                </ThemedText>
                <ThemedText
                  type="defaultSemiBold"
                  style={[
                    styles.netAmount,
                    {
                      color:
                        displayedIncome >= 0 ? incomeGreen : expenseRed,
                    },
                  ]}
                >
                  {formatTk(displayedIncome, language)}
                </ThemedText>
                {userType === "driver" && (
                  <ThemedText
                    style={[
                      styles.ownerIncome,
                      { color: isDark ? zincColors[400] : zincColors[500] },
                    ]}
                    numberOfLines={1}
                  >
                    {t("common.ownerMainEarning")}:{" "}
                    {formatTk(totals.ownerMainEarning, language)}
                  </ThemedText>
                )}
              </View>
            </View>

            <View style={styles.rightContent}>
              {userNicknames.length > 1 && (
                <View style={styles.nicknameContainer}>
                  {userNicknames.length > 4
                    ? userNicknames
                        .slice(0, 4)
                        .map((nickname, index) => (
                          <NicknameCircle
                            key={nickname}
                            nickname={nickname}
                            color={color}
                            index={index}
                            isEllipsis={index === 3}
                          />
                        ))
                    : userNicknames.map((nickname, index) => (
                        <NicknameCircle
                          key={nickname}
                          nickname={nickname}
                          color={color}
                          index={index}
                        />
                      ))}
                </View>
              )}
              <IconSymbol
                name="chevron.right"
                size={16}
                color={isDark ? zincColors[500] : zincColors[400]}
              />
            </View>
          </View>
        </Link>
      </ReanimatedSwipeable>
      <ConfirmDeleteModal
        visible={deletePromptVisible}
        title={t("car.detail.deleteCarTitle")}
        message={t("car.detail.deleteCarMessage")}
        onCancel={() => setDeletePromptVisible(false)}
        onConfirm={handleConfirmDelete}
      />
    </Animated.View>
  );
}

export const NicknameCircle = ({
  nickname,
  color,
  index = 0,
  isEllipsis = false,
}: {
  nickname: string;
  color: string;
  index?: number;
  isEllipsis?: boolean;
}) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <ThemedText
      type="defaultSemiBold"
      style={[
        styles.nicknameCircle,
        isEllipsis && styles.ellipsisCircle,
        {
          backgroundColor: color,
          borderColor: isDark ? "#000000" : "#ffffff",
          marginLeft: index > 0 ? -6 : 0,
        },
      ]}
    >
      {isEllipsis ? "..." : (nickname?.[0] ?? "?").toUpperCase()}
    </ThemedText>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  swipeContainer: {
    borderRadius: 16,
    overflow: "hidden",
  },
  rightAction: {
    width: RIGHT_ACTION_WIDTH,
    height: 78,
    backgroundColor: appleRed,
    alignItems: "center",
    justifyContent: "center",
  },
  swipeable: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 16,
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 1,
  },
  textContent: {
    flexShrink: 1,
    gap: 1,
  },
  carName: {
    fontSize: 16,
    lineHeight: 22,
  },
  entryCount: {
    fontSize: 12,
    lineHeight: 16,
  },
  netAmount: {
    fontSize: 14,
    lineHeight: 19,
    marginTop: 1,
  },
  ownerIncome: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 1,
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nicknameContainer: {
    flexDirection: "row",
    marginRight: 2,
  },
  nicknameCircle: {
    fontSize: 12,
    color: "white",
    borderWidth: 1,
    borderColor: "white",
    borderRadius: 16,
    padding: 1,
    width: 24,
    height: 24,
    textAlign: "center",
    lineHeight: 20,
  },
  ellipsisCircle: {
    lineHeight: 0,
    marginLeft: -6,
  },
});
