
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

type ActiveTab =
  | "dashboard"
  | "bookings"
  | "services"
  | "schedule"
  | "earnings"
  | "profile";

type Props = {
  active: ActiveTab;
};

const items = [
  {
    key: "dashboard" as ActiveTab,
    label: "Home",
    icon: "grid-outline" as keyof typeof Ionicons.glyphMap,
    activeIcon: "grid" as keyof typeof Ionicons.glyphMap,
    route: "/provider-dashboard",
  },
  {
    key: "bookings" as ActiveTab,
    label: "Bookings",
    icon: "calendar-outline" as keyof typeof Ionicons.glyphMap,
    activeIcon: "calendar" as keyof typeof Ionicons.glyphMap,
    route: "/provider-bookings",
  },
  {
    key: "services" as ActiveTab,
    label: "Services",
    icon: "briefcase-outline" as keyof typeof Ionicons.glyphMap,
    activeIcon: "briefcase" as keyof typeof Ionicons.glyphMap,
    route: "/provider-services",
  },
  {
    key: "schedule" as ActiveTab,
    label: "Schedule",
    icon: "time-outline" as keyof typeof Ionicons.glyphMap,
    activeIcon: "time" as keyof typeof Ionicons.glyphMap,
    route: "/provider-schedule",
  },
  {
    key: "earnings" as ActiveTab,
    label: "Earnings",
    icon: "wallet-outline" as keyof typeof Ionicons.glyphMap,
    activeIcon: "wallet" as keyof typeof Ionicons.glyphMap,
    route: "/provider-earnings",
  },
  {
    key: "profile" as ActiveTab,
    label: "Profile",
    icon: "person-outline" as keyof typeof Ionicons.glyphMap,
    activeIcon: "person" as keyof typeof Ionicons.glyphMap,
    route: "/provider-profile",
  },
];

export default function ProviderBottomNav({ active }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.navBar}>
        {items.map((item) => {
          const isActive = active === item.key;

          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={({ pressed }) => [
                styles.navItem,
                pressed && styles.pressed,
              ]}
              onPress={() => {
                if (!isActive) {
                  router.replace(item.route as any);
                }
              }}
            >
              <View
                style={[
                  styles.iconBox,
                  isActive && styles.activeIconBox,
                ]}
              >
                <Ionicons
                  name={isActive ? item.activeIcon : item.icon}
                  size={20}
                  color={isActive ? "#2563EB" : "#64748B"}
                />
              </View>

              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  isActive && styles.activeLabel,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 5,
    paddingBottom: 10,
  },
  navBar: {
    height: 70,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.65,
  },
  iconBox: {
    width: 36,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  activeIconBox: {
    backgroundColor: "#EFF6FF",
  },
  label: {
    marginTop: 3,
    fontSize: 9,
    fontWeight: "600",
    color: "#64748B",
  },
  activeLabel: {
    color: "#2563EB",
    fontWeight: "700",
  },
});
