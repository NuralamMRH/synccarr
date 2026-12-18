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
import { appleRed, borderColor, expenseRed, incomeGreen } from "@/constants/Colors";
import { useDelCarCallback } from "@/stores/CarsStore";
import {
  useCarCollaboratorNicknames,
  useCarEntryCount,
  useCarTotals,
  useCarValue,
} from "@/stores/CarStore";
import { useLanguage } from "@/i18n/LanguageContext";
import { formatAmount, formatTk } from "@/lib/carMath";
import { IconCircle } from "./IconCircle";
import { ThemedText } from "./ThemedText";
import { IconSymbol } from "./ui/IconSymbol";

configureReanimatedLogger({ strict: false });

export default function CarListItem({ carId }: { carId: string }) {
  const { t, language } = useLanguage();
  const [name] = useCarValue(carId, "name");
  const [emoji] = useCarValue(carId, "emoji");
  const [color] = useCarValue(carId, "color");
  const entryCount = useCarEntryCount(carId);
  const userNicknames = useCarCollaboratorNicknames(carId);
  const totals = useCarTotals(carId);

  const deleteCallback = useDelCarCallback(carId);

  const countLabel =
    entryCount === 1
      ? t("common.entryCountOne")
      : t("common.entriesCount", {
          count: formatAmount(entryCount, language, 0),
        });

  const RightAction = (
    prog: SharedValue<number>,
    drag: SharedValue<number>
  ) => {
    const styleAnimation = useAnimatedStyle(() => ({
      transform: [{ translateX: drag.value + 200 }],
    }));

    return (
      <Pressable
        onPress={() => {
          if (process.env.EXPO_OS === "ios") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          }
          deleteCallback();
        }}
      >
        <Reanimated.View style={[styleAnimation, styles.rightAction]}>
          <IconSymbol name="trash.fill" size={24} color="white" />
        </Reanimated.View>
      </Pressable>
    );
  };

  return (
    <Animated.View entering={FadeIn}>
      <ReanimatedSwipeable
        key={carId}
        friction={2}
        enableTrackpadTwoFingerGesture
        rightThreshold={40}
        renderRightActions={RightAction}
        overshootRight={false}
      >
        <Link href={{ pathname: "/car/[carId]", params: { carId } }}>
          <View style={styles.swipeable}>
            <View style={styles.leftContent}>
              <IconCircle emoji={emoji || "🚗"} backgroundColor={color} />
              <View style={styles.textContent}>
                <ThemedText type="defaultSemiBold" numberOfLines={1}>
                  {name || t("common.unknown")}
                </ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.entryCount}>
                  {countLabel}
                </ThemedText>
                <ThemedText
                  type="defaultSemiBold"
                  style={[
                    styles.netAmount,
                    {
                      color:
                        totals.actualIncome >= 0 ? incomeGreen : expenseRed,
                    },
                  ]}
                >
                  {formatTk(totals.actualIncome, language)}
                </ThemedText>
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
              <IconSymbol name="chevron.right" size={14} color="#A1A1AA" />
            </View>
          </View>
        </Link>
      </ReanimatedSwipeable>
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
  rightAction: {
    width: 200,
    height: 72,
    backgroundColor: appleRed,
    alignItems: "center",
    justifyContent: "center",
  },
  swipeable: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: borderColor,
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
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
  entryCount: {
    fontSize: 12,
    color: "gray",
  },
  netAmount: {
    fontSize: 12,
  },
  rightContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  nicknameContainer: {
    flexDirection: "row",
    marginRight: 4,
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
