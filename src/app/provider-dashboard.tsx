import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, router } from "expo-router";

import ProviderBottomNav from "../components/ProviderBottomNav";

const STORAGE_KEY = "servihub_bookings";
const PROFILE_STORAGE_KEY = "servihub_provider_profile";

type Booking = {
  id?: string | number;
  customer?: string;
  customerName?: string;
  service?: string;
  status?: string;
  location?: string;
  date?: string;
  time?: string;
  price?: string | number;
};

type ProviderProfile = {
  name?: string;
  fullName?: string;
  businessName?: string;
  firstName?: string;
};

const COLORS = {
  primary: "#2563EB",
  primaryLight: "#EFF6FF",
  background: "#F8FAFC",
  white: "#FFFFFF",
  text: "#0F172A",
  secondary: "#64748B",
  border: "#E2E8F0",
  green: "#16A34A",
  greenLight: "#DCFCE7",
  orange: "#D97706",
  orangeLight: "#FEF3C7",
  red: "#DC2626",
};

export default function ProviderDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [profile, setProfile] = useState<ProviderProfile>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const [bookingData, profileData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(PROFILE_STORAGE_KEY),
      ]);

      if (bookingData) {
        const parsed = JSON.parse(bookingData);
        const list = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.bookings)
            ? parsed.bookings
            : [];

        setBookings(list);
      } else {
        setBookings([]);
      }

      if (profileData) {
        setProfile(JSON.parse(profileData));
      }
    } catch (error) {
      console.error("Dashboard loading error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadDashboard();
    }, [loadDashboard]),
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "pending",
  );

  const acceptedBookings = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "accepted",
  );

  const completedBookings = bookings.filter(
    (booking) => booking.status?.toLowerCase() === "completed",
  );

  const providerName =
    profile.businessName ||
    profile.name ||
    profile.fullName ||
    profile.firstName ||
    "Provider";

  const recentBookings = [...bookings].slice(-4).reverse();

  const openBookings = () => {
    router.push("/provider-bookings" as any);
  };

  const openEarnings = () => {
    router.push("/provider-earnings" as any);
  };

  const openProfile = () => {
    router.push("/provider-profile" as any);
  };

  const formatPrice = (price?: string | number) => {
    if (price === undefined || price === null || price === "") {
      return "Price not set";
    }

    const numericPrice = Number(price);

    if (!Number.isNaN(numericPrice)) {
      return `${numericPrice.toLocaleString()} ETB`;
    }

    return String(price);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadDashboard();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.providerName}>{providerName}</Text>
            <Text style={styles.headerSubtitle}>
              Here's what's happening with your business.
            </Text>
          </View>

          <Pressable style={styles.profileButton} onPress={openProfile}>
            <Ionicons name="person-outline" size={24} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* Business status */}
        <View style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Ionicons
              name="briefcase-outline"
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.statusContent}>
            <Text style={styles.statusTitle}>Provider dashboard</Text>
            <Text style={styles.statusSubtitle}>
              Manage your services and customer bookings.
            </Text>
          </View>

          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Active</Text>
          </View>
        </View>

        {/* Overview */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Overview</Text>
            <Text style={styles.sectionSubtitle}>Your booking activity</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: COLORS.primaryLight },
              ]}
            >
              <Ionicons
                name="calendar-outline"
                size={21}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.statNumber}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Total bookings</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[styles.statIcon, { backgroundColor: COLORS.orangeLight }]}
            >
              <Ionicons name="time-outline" size={21} color={COLORS.orange} />
            </View>
            <Text style={styles.statNumber}>{pendingBookings.length}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[styles.statIcon, { backgroundColor: COLORS.greenLight }]}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={21}
                color={COLORS.green}
              />
            </View>
            <Text style={styles.statNumber}>{acceptedBookings.length}</Text>
            <Text style={styles.statLabel}>Accepted</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: "#F1F5F9" }]}>
              <Ionicons
                name="trophy-outline"
                size={21}
                color={COLORS.secondary}
              />
            </View>
            <Text style={styles.statNumber}>{completedBookings.length}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Quick actions */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Quick actions</Text>
            <Text style={styles.sectionSubtitle}>
              Manage your provider account
            </Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <Pressable style={styles.actionCard} onPress={openBookings}>
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: COLORS.primaryLight },
              ]}
            >
              <Ionicons name="calendar" size={24} color={COLORS.primary} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>Manage bookings</Text>
              <Text style={styles.actionSubtitle}>
                Review and respond to requests
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.secondary}
            />
          </Pressable>

          <Pressable style={styles.actionCard} onPress={openEarnings}>
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: COLORS.greenLight },
              ]}
            >
              <Ionicons name="wallet-outline" size={24} color={COLORS.green} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>My earnings</Text>
              <Text style={styles.actionSubtitle}>
                View your earnings information
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.secondary}
            />
          </Pressable>

          <Pressable style={styles.actionCard} onPress={openProfile}>
            <View style={[styles.actionIcon, { backgroundColor: "#F1F5F9" }]}>
              <Ionicons
                name="person-outline"
                size={24}
                color={COLORS.secondary}
              />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={styles.actionTitle}>My profile</Text>
              <Text style={styles.actionSubtitle}>
                Manage your provider information
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={COLORS.secondary}
            />
          </Pressable>
        </View>

        {/* Recent bookings */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent bookings</Text>
            <Text style={styles.sectionSubtitle}>
              Your latest customer requests
            </Text>
          </View>

          <Pressable onPress={openBookings}>
            <Text style={styles.viewAllText}>View all</Text>
          </Pressable>
        </View>

        {recentBookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="calendar-outline"
                size={32}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptySubtitle}>
              Your customer bookings will appear here when they arrive.
            </Text>
            <Pressable style={styles.emptyButton} onPress={openBookings}>
              <Text style={styles.emptyButtonText}>Open bookings</Text>
            </Pressable>
          </View>
        ) : (
          recentBookings.map((booking, index) => {
            const status = booking.status?.toLowerCase() || "pending";

            const statusColor =
              status === "accepted"
                ? COLORS.green
                : status === "completed"
                  ? COLORS.primary
                  : status === "declined"
                    ? COLORS.red
                    : COLORS.orange;

            const statusBackground =
              status === "accepted"
                ? COLORS.greenLight
                : status === "completed"
                  ? COLORS.primaryLight
                  : status === "declined"
                    ? "#FEE2E2"
                    : COLORS.orangeLight;

            return (
              <Pressable
                key={String(booking.id ?? index)}
                style={styles.bookingCard}
                onPress={openBookings}
              >
                <View style={styles.bookingIcon}>
                  <Ionicons
                    name="construct-outline"
                    size={23}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.bookingDetails}>
                  <Text style={styles.bookingService} numberOfLines={1}>
                    {booking.service || "Service booking"}
                  </Text>
                  <Text style={styles.bookingCustomer}>
                    {booking.customer || booking.customerName || "Customer"}
                  </Text>
                  <Text style={styles.bookingDate}>
                    {[booking.date, booking.time].filter(Boolean).join(" • ") ||
                      "Date not specified"}
                  </Text>
                  <Text style={styles.bookingPrice}>
                    {formatPrice(booking.price)}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusBackground },
                  ]}
                >
                  <Text
                    style={[styles.statusBadgeText, { color: statusColor }]}
                  >
                    {status}
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}

        <Text style={styles.footerText}>ServiHub Provider Dashboard</Text>
      </ScrollView>

      <ProviderBottomNav active="dashboard" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    color: COLORS.secondary,
    fontSize: 14,
    marginTop: 14,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  providerName: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 7,
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  statusCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 27,
  },
  statusIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  statusContent: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
  },
  statusSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },
  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.greenLight,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.green,
    marginRight: 5,
  },
  onlineText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.green,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  statCard: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },
  actionsContainer: {
    marginBottom: 26,
  },
  actionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  actionIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextContainer: {
    flex: 1,
    marginLeft: 13,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  actionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },
  viewAllText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },
  emptySubtitle: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 17,
  },
  emptyButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
  },
  bookingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 11,
  },
  bookingIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  bookingDetails: {
    flex: 1,
    marginLeft: 11,
  },
  bookingService: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },
  bookingCustomer: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },
  bookingDate: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 4,
  },
  bookingPrice: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.text,
    marginTop: 5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
    marginLeft: 6,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  footerText: {
    fontSize: 11,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 15,
  },
});
