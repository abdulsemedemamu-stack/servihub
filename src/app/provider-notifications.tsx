import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { apiRequest, getAuthToken } from "../lib/api";

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
};

export default function ProviderNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  const loadNotifications = useCallback(async (showLoader = false) => {
    if (showLoader) {
      setRefreshing(true);
    }

    try {
      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in again to view notifications.");
      }

      const result = await apiRequest<{
        notifications: NotificationItem[];
      }>("/notifications", {}, token);

      setNotifications(result.notifications || []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load notifications.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const interval = setInterval(() => {
      loadNotifications();
    }, 10000);

    return () => clearInterval(interval);
  }, [loadNotifications]);

  const markAsRead = async (id: string) => {
    try {
      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      await apiRequest(`/notifications/${id}/read`, { method: "PATCH" }, token);

      setNotifications((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, read_at: item.read_at || new Date().toISOString() }
            : item,
        ),
      );
    } catch (err) {
      Alert.alert(
        "Could not update notification",
        err instanceof Error ? err.message : "Please try again.",
      );
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      await apiRequest("/notifications/read-all", { method: "PATCH" }, token);

      const now = new Date().toISOString();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          read_at: item.read_at || now,
        })),
      );
    } catch (err) {
      Alert.alert(
        "Could not update notifications",
        err instanceof Error ? err.message : "Please try again.",
      );
    }
  };

  const handleNotificationPress = async (notification: NotificationItem) => {
    if (!notification.read_at) {
      await markAsRead(notification.id);
    }

    router.push("/provider-bookings");
  };

  const getIcon = (title: string): keyof typeof Ionicons.glyphMap => {
    const value = title.toLowerCase();

    if (value.includes("booking")) return "calendar-outline";
    if (value.includes("job")) return "construct-outline";
    if (value.includes("payment")) return "wallet-outline";

    return "notifications-outline";
  };

  const getIconColor = (title: string) => {
    const value = title.toLowerCase();

    if (value.includes("booking")) return "#2563EB";
    if (value.includes("job")) return "#16A34A";
    if (value.includes("payment")) return "#7C3AED";

    return "#64748B";
  };

  const formatTime = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Recently";
    }

    return parsed.toLocaleString();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#0F172A" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>

          {unreadCount > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        <Pressable
          style={styles.moreButton}
          disabled={unreadCount === 0}
          onPress={() =>
            Alert.alert(
              "Mark all as read?",
              "This will mark all your notifications as read.",
              [
                { text: "Cancel", style: "cancel" },
                { text: "Mark all", onPress: markAllAsRead },
              ],
            )
          }
        >
          <Ionicons
            name="ellipsis-horizontal"
            size={22}
            color={unreadCount > 0 ? "#0F172A" : "#CBD5E1"}
          />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNotifications(true)}
          />
        }
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Ionicons name="notifications" size={24} color="#2563EB" />
          </View>

          <View style={styles.summaryContent}>
            <Text style={styles.summaryTitle}>Stay updated</Text>
            <Text style={styles.summaryText}>
              You have{" "}
              <Text style={styles.summaryBold}>{unreadCount} unread</Text>{" "}
              notifications.
            </Text>
          </View>

          {unreadCount > 0 && (
            <Pressable onPress={markAllAsRead} style={styles.readAllButton}>
              <Text style={styles.readAllText}>Read all</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>All notifications</Text>

          <Pressable onPress={() => loadNotifications(true)}>
            <Ionicons name="refresh" size={20} color="#2563EB" />
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.stateText}>Loading notifications...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerState}>
            <Ionicons name="alert-circle-outline" size={38} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => loadNotifications(true)}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.centerState}>
            <Ionicons
              name="notifications-off-outline"
              size={42}
              color="#94A3B8"
            />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.stateText}>
              New booking updates will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.notificationList}>
            {notifications.map((notification) => {
              const unread = !notification.read_at;
              const iconColor = getIconColor(notification.title);

              return (
                <Pressable
                  key={notification.id}
                  style={[styles.notificationCard, unread && styles.unreadCard]}
                  onPress={() => handleNotificationPress(notification)}
                >
                  <View
                    style={[
                      styles.notificationIcon,
                      { backgroundColor: `${iconColor}12` },
                    ]}
                  >
                    <Ionicons
                      name={getIcon(notification.title)}
                      size={22}
                      color={iconColor}
                    />
                  </View>

                  <View style={styles.notificationContent}>
                    <View style={styles.notificationTitleRow}>
                      <Text
                        style={[
                          styles.notificationTitle,
                          unread && styles.unreadTitle,
                        ]}
                        numberOfLines={2}
                      >
                        {notification.title}
                      </Text>

                      {unread && <View style={styles.unreadDot} />}
                    </View>

                    <Text style={styles.notificationMessage}>
                      {notification.body}
                    </Text>

                    <Text style={styles.notificationTime}>
                      {formatTime(notification.created_at)}
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.securityCard}>
          <Ionicons name="shield-checkmark-outline" size={21} color="#2563EB" />
          <Text style={styles.securityText}>
            Your notifications are connected to your ServiHub account and saved
            in the database.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    height: 70,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
  },
  headerCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 13,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: "#0F172A",
  },
  headerBadge: {
    minWidth: 23,
    height: 23,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  headerBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#FFFFFF",
  },
  moreButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 25,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  summaryContent: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  summaryText: {
    fontSize: 12.5,
    color: "#64748B",
    marginTop: 4,
  },
  summaryBold: {
    fontWeight: "800",
    color: "#2563EB",
  },
  readAllButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  readAllText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#2563EB",
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  notificationList: {
    marginBottom: 25,
  },
  notificationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  unreadCard: {
    borderColor: "#BFDBFE",
    backgroundColor: "#F8FBFF",
  },
  notificationIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
    paddingRight: 8,
  },
  notificationTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  notificationTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },
  unreadTitle: {
    color: "#0F172A",
    fontWeight: "900",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#2563EB",
    marginLeft: 7,
  },
  notificationMessage: {
    fontSize: 12.5,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 5,
  },
  notificationTime: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 7,
  },
  centerState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 45,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  stateText: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 10,
    textAlign: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 12,
  },
  errorText: {
    fontSize: 13,
    color: "#DC2626",
    textAlign: "center",
    marginTop: 10,
  },
  retryButton: {
    backgroundColor: "#2563EB",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 15,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  securityCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EFF6FF",
    borderRadius: 17,
    padding: 15,
    marginTop: 14,
  },
  securityText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
    color: "#475569",
    marginLeft: 10,
  },
});
