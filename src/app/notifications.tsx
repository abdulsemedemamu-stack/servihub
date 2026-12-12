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

export default function CustomerNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  const loadNotifications = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);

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

      if (!token) throw new Error("Please log in again.");

      await apiRequest(`/notifications/${id}/read`, { method: "PATCH" }, token);

      setNotifications((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                read_at: item.read_at || new Date().toISOString(),
              }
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

      if (!token) throw new Error("Please log in again.");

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

  const handleNotificationPress = async (item: NotificationItem) => {
    if (!item.read_at) {
      await markAsRead(item.id);
    }

    router.push("/bookings");
  };

  const getIcon = (title: string): keyof typeof Ionicons.glyphMap => {
    const value = title.toLowerCase();

    if (value.includes("accepted")) return "checkmark-circle-outline";
    if (value.includes("rejected")) return "close-circle-outline";
    if (value.includes("started") || value.includes("job")) {
      return "construct-outline";
    }
    if (value.includes("completed")) return "checkmark-done-circle-outline";
    if (value.includes("cancelled")) return "calendar-clear-outline";

    return "notifications-outline";
  };

  const formatTime = (date: string) => {
    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "Recently"
      : parsed.toLocaleString();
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
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        <Pressable
          style={styles.refreshButton}
          onPress={() => loadNotifications(true)}
        >
          <Ionicons name="refresh" size={21} color="#2563EB" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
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
            <Text style={styles.summaryTitle}>Booking updates</Text>
            <Text style={styles.summaryText}>
              You have {unreadCount} unread notifications.
            </Text>
          </View>

          {unreadCount > 0 && (
            <Pressable onPress={markAllAsRead} style={styles.readAllButton}>
              <Text style={styles.readAllText}>Read all</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All notifications</Text>
          <Text style={styles.countText}>{notifications.length} total</Text>
        </View>

        {loading ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.stateText}>Loading notifications...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateContainer}>
            <Ionicons name="alert-circle-outline" size={40} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => loadNotifications(true)}
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.stateContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={42}
              color="#94A3B8"
            />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.stateText}>
              Updates about your bookings will appear here.
            </Text>
          </View>
        ) : (
          <View>
            {notifications.map((item) => {
              const unread = !item.read_at;

              return (
                <Pressable
                  key={item.id}
                  style={[styles.notificationCard, unread && styles.unreadCard]}
                  onPress={() => handleNotificationPress(item)}
                >
                  <View style={styles.notificationIcon}>
                    <Ionicons
                      name={getIcon(item.title)}
                      size={23}
                      color="#2563EB"
                    />
                  </View>

                  <View style={styles.notificationContent}>
                    <View style={styles.titleRow}>
                      <Text
                        style={[
                          styles.notificationTitle,
                          unread && styles.unreadTitle,
                        ]}
                      >
                        {item.title}
                      </Text>

                      {unread && <View style={styles.unreadDot} />}
                    </View>

                    <Text style={styles.message}>{item.body}</Text>
                    <Text style={styles.time}>
                      {formatTime(item.created_at)}
                    </Text>
                  </View>

                  <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark-outline" size={21} color="#2563EB" />
          <Text style={styles.infoText}>
            Your booking notifications are saved securely in your ServiHub
            account.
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
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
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
  badge: {
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    paddingHorizontal: 6,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  refreshButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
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
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  readAllButton: {
    padding: 8,
  },
  readAllText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#2563EB",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  countText: {
    fontSize: 12,
    color: "#64748B",
  },
  notificationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 15,
    marginBottom: 10,
  },
  unreadCard: {
    backgroundColor: "#F8FBFF",
    borderColor: "#BFDBFE",
  },
  notificationIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
    paddingRight: 8,
  },
  titleRow: {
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
  message: {
    fontSize: 12.5,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 5,
  },
  time: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 7,
  },
  stateContainer: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 40,
  },
  stateText: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 10,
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
  infoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#EFF6FF",
    borderRadius: 17,
    padding: 15,
    marginTop: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
    color: "#475569",
    marginLeft: 10,
  },
});
