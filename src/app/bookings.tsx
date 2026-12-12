import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { apiRequest, getAuthToken } from "../lib/api";

type BookingStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

type Booking = {
  id: string;
  service_title: string;
  price_etb: string | number;
  customer_name?: string;
  business_name?: string;
  address: string;
  phone: string;
  scheduled_at: string;
  notes?: string | null;
  status: BookingStatus;
  created_at?: string;
};

type Filter =
  | "all"
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rejected";

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Rejected", value: "rejected" },
];

const COLORS = {
  background: "#F5F7FB",
  white: "#FFFFFF",
  primary: "#2563EB",
  dark: "#172033",
  muted: "#7B8497",
  border: "#E8ECF3",
  green: "#15803D",
  greenBg: "#DCFCE7",
  orange: "#C2410C",
  orangeBg: "#FFEDD5",
  red: "#DC2626",
  redBg: "#FEE2E2",
  purple: "#6D28D9",
  purpleBg: "#EDE9FE",
};

function getStatusLabel(status: BookingStatus) {
  const labels: Record<BookingStatus, string> = {
    pending: "Pending",
    accepted: "Accepted",
    in_progress: "In Progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
  };

  return labels[status] || status;
}

function getStatusColors(status: BookingStatus) {
  switch (status) {
    case "completed":
      return { text: COLORS.green, background: COLORS.greenBg };
    case "cancelled":
    case "rejected":
      return { text: COLORS.red, background: COLORS.redBg };
    case "accepted":
    case "in_progress":
      return { text: COLORS.purple, background: COLORS.purpleBg };
    default:
      return { text: COLORS.orange, background: COLORS.orangeBg };
  }
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Time unavailable";
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPrice(value: string | number) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "ETB 0";

  return `ETB ${amount.toLocaleString()}`;
}

export default function BookingsScreen() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in to view your bookings.");
      }

      const response = await apiRequest<{ bookings: Booking[] }>(
        "/bookings/mine",
        {},
        token,
      );

      const sortedBookings = (response.bookings || []).sort(
        (a, b) =>
          new Date(b.created_at || b.scheduled_at).getTime() -
          new Date(a.created_at || a.scheduled_at).getTime(),
      );

      setBookings(sortedBookings);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load your bookings.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings]),
  );

  const filteredBookings = useMemo(() => {
    if (filter === "all") return bookings;

    return bookings.filter((booking) => booking.status === filter);
  }, [bookings, filter]);

  const cancelBooking = (booking: Booking) => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        {
          text: "Keep Booking",
          style: "cancel",
        },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: async () => {
            try {
              setCancellingId(booking.id);

              const token = await getAuthToken();

              if (!token) {
                throw new Error("Please log in again.");
              }

              await apiRequest(
                `/bookings/${booking.id}/status`,
                {
                  method: "PATCH",
                  body: JSON.stringify({ status: "cancelled" }),
                },
                token,
              );

              await loadBookings(false);

              Alert.alert(
                "Booking Cancelled",
                "Your booking has been cancelled successfully.",
              );
            } catch (err) {
              Alert.alert(
                "Cancellation Failed",
                err instanceof Error
                  ? err.message
                  : "Could not cancel this booking.",
              );
            } finally {
              setCancellingId(null);
            }
          },
        },
      ],
    );
  };

  const openBooking = (booking: Booking) => {
    router.push({
      pathname: "/booking-tracking",
      params: {
        bookingId: booking.id,
      },
    });
  };

  const renderBooking = ({ item }: { item: Booking }) => {
    const statusColors = getStatusColors(item.status);
    const canCancel = item.status === "pending" || item.status === "accepted";
    const isCancelling = cancellingId === item.id;

    return (
      <View style={styles.bookingCard}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => openBooking(item)}
        >
          <View style={styles.cardTop}>
            <View style={styles.serviceIcon}>
              <Ionicons
                name="construct-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName} numberOfLines={1}>
                {item.service_title}
              </Text>
              <Text style={styles.bookingId}>
                Booking ID: {item.id.slice(0, 8)}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusColors.background },
              ]}
            >
              <Text style={[styles.statusText, { color: statusColors.text }]}>
                {getStatusLabel(item.status)}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={17} color={COLORS.muted} />
            <Text style={styles.detailText}>
              {formatDate(item.scheduled_at)}
            </Text>

            <Ionicons
              name="time-outline"
              size={17}
              color={COLORS.muted}
              style={styles.timeIcon}
            />
            <Text style={styles.detailText}>
              {formatTime(item.scheduled_at)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={17} color={COLORS.muted} />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.business_name || "Service Provider"}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={17} color={COLORS.muted} />
            <Text style={styles.detailText} numberOfLines={2}>
              {item.address}
            </Text>
          </View>

          <View style={styles.cardBottom}>
            <View>
              <Text style={styles.priceLabel}>Service price</Text>
              <Text style={styles.price}>{formatPrice(item.price_etb)}</Text>
            </View>

            <View style={styles.trackButton}>
              <Text style={styles.trackButtonText}>Track Booking</Text>
              <Ionicons name="chevron-forward" size={16} color={COLORS.white} />
            </View>
          </View>
        </TouchableOpacity>

        {canCancel && (
          <TouchableOpacity
            style={styles.cancelButton}
            disabled={isCancelling}
            onPress={() => cancelBooking(item)}
          >
            {isCancelling ? (
              <ActivityIndicator color={COLORS.red} size="small" />
            ) : (
              <>
                <Ionicons
                  name="close-circle-outline"
                  size={17}
                  color={COLORS.red}
                />
                <Text style={styles.cancelButtonText}>Cancel Booking</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const activeCount = bookings.filter(
    (booking) =>
      booking.status === "accepted" || booking.status === "in_progress",
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "completed",
  ).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={23} color={COLORS.dark} />
        </TouchableOpacity>

        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>My Bookings</Text>
          <Text style={styles.headerSubtitle}>
            Manage your service requests
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={() => {
            setRefreshing(true);
            loadBookings(false);
          }}
        >
          <Ionicons name="refresh-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryNumber}>{bookings.length}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNumber, { color: COLORS.orange }]}>
            {pendingCount}
          </Text>
          <Text style={styles.summaryLabel}>Pending</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNumber, { color: COLORS.purple }]}>
            {activeCount}
          </Text>
          <Text style={styles.summaryLabel}>Active</Text>
        </View>

        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNumber, { color: COLORS.green }]}>
            {completedCount}
          </Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
      </View>

      <FlatList
        horizontal
        data={filters}
        keyExtractor={(item) => item.value}
        showsHorizontalScrollIndicator={false}
        style={styles.filterList}
        contentContainerStyle={styles.filterContainer}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => setFilter(item.value)}
            style={[
              styles.filterButton,
              filter === item.value && styles.activeFilter,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === item.value && styles.activeFilterText,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your bookings...</Text>
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <Ionicons name="alert-circle-outline" size={45} color={COLORS.red} />
          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => loadBookings()}
          >
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          keyExtractor={(item) => item.id}
          renderItem={renderBooking}
          contentContainerStyle={[
            styles.listContent,
            filteredBookings.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadBookings(false);
              }}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="calendar-clear-outline"
                  size={46}
                  color={COLORS.primary}
                />
              </View>

              <Text style={styles.emptyTitle}>
                {filter === "all"
                  ? "No bookings yet"
                  : `No ${getStatusLabel(filter as BookingStatus).toLowerCase()} bookings`}
              </Text>

              <Text style={styles.emptyDescription}>
                {filter === "all"
                  ? "When you book a service, your requests will appear here."
                  : "Try another status filter to see your bookings."}
              </Text>

              {filter === "all" && (
                <TouchableOpacity
                  style={styles.browseButton}
                  onPress={() => router.push("/home")}
                >
                  <Text style={styles.browseButtonText}>Explore Services</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={COLORS.white}
                  />
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 13,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.dark,
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.muted,
  },
  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#E8F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginBottom: 12,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.dark,
  },
  summaryLabel: {
    marginTop: 5,
    fontSize: 10,
    color: COLORS.muted,
  },
  filterList: {
    flexGrow: 0,
    marginBottom: 10,
  },
  filterContainer: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeFilter: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.muted,
  },
  activeFilterText: {
    color: COLORS.white,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 35,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  bookingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: "#15213B",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  serviceIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: "#E8F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  serviceInfo: {
    flex: 1,
    marginLeft: 11,
    marginRight: 7,
  },
  serviceName: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.dark,
  },
  bookingId: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 5,
  },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 15,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },
  detailText: {
    fontSize: 12,
    color: COLORS.muted,
    marginLeft: 7,
    flexShrink: 1,
  },
  timeIcon: {
    marginLeft: 15,
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 5,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  priceLabel: {
    fontSize: 11,
    color: COLORS.muted,
  },
  price: {
    marginTop: 4,
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.dark,
  },
  trackButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
  },
  trackButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
    marginRight: 4,
  },
  cancelButton: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 38,
  },
  cancelButtonText: {
    color: COLORS.red,
    fontSize: 12,
    fontWeight: "700",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  loadingText: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 12,
  },
  errorText: {
    color: COLORS.red,
    fontSize: 13,
    textAlign: "center",
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 16,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: "700",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
    paddingBottom: 60,
  },
  emptyIcon: {
    width: 94,
    height: 94,
    borderRadius: 30,
    backgroundColor: "#E8F0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.dark,
  },
  emptyDescription: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 23,
  },
  browseButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
  },
  browseButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
    marginRight: 8,
  },
});
