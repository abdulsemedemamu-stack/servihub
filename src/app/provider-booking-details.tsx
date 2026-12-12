import React, { useCallback, useEffect, useMemo, useState } from "react";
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

import ProviderBottomNav from "../components/ProviderBottomNav";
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
  customer_name?: string;
  service_title: string;
  scheduled_at: string;
  address: string;
  phone?: string;
  price_etb: string | number;
  status: BookingStatus;
  business_name?: string;
  notes?: string | null;
};

type Filter = "all" | "pending" | "accepted" | "in_progress" | "completed";

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Accepted", value: "accepted" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
];

export default function ProviderBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in again to view your bookings.");
      }

      const response = await apiRequest<{ bookings: Booking[] }>(
        "/bookings/mine",
        {},
        token,
      );

      setBookings(response.bookings || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();

    const interval = setInterval(() => {
      loadBookings(false);
    }, 10000);

    return () => clearInterval(interval);
  }, [loadBookings]);

  const filteredBookings = useMemo(() => {
    if (filter === "all") return bookings;
    return bookings.filter((booking) => booking.status === filter);
  }, [bookings, filter]);

  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending",
  ).length;

  const acceptedCount = bookings.filter(
    (booking) => booking.status === "accepted",
  ).length;

  const inProgressCount = bookings.filter(
    (booking) => booking.status === "in_progress",
  ).length;

  const updateBookingStatus = async (
    booking: Booking,
    status: BookingStatus,
  ) => {
    try {
      setUpdatingId(booking.id);

      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      await apiRequest(
        `/bookings/${booking.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
        token,
      );

      await loadBookings(false);

      const messages: Record<string, string> = {
        accepted: "You have accepted this booking.",
        rejected: "You have rejected this booking.",
        in_progress: "The job is now in progress.",
        completed: "The job has been marked as completed.",
      };

      Alert.alert("Booking Updated", messages[status]);
    } catch (err) {
      Alert.alert(
        "Update Failed",
        err instanceof Error ? err.message : "Could not update booking.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmAction = (
    booking: Booking,
    status: BookingStatus,
    title: string,
    message: string,
  ) => {
    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        style: status === "rejected" ? "destructive" : "default",
        onPress: () => updateBookingStatus(booking, status),
      },
    ]);
  };

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatPrice = (value: string | number) => {
    const amount = Number(value);

    return Number.isFinite(amount)
      ? `${amount.toLocaleString()} ETB`
      : `${value} ETB`;
  };

  const getInitials = (name?: string) => {
    if (!name) return "CU";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
  };

  const getStatusLabel = (status: BookingStatus) => {
    const labels: Record<BookingStatus, string> = {
      pending: "Pending",
      accepted: "Accepted",
      in_progress: "In Progress",
      completed: "Completed",
      rejected: "Rejected",
      cancelled: "Cancelled",
    };

    return labels[status];
  };

  const getStatusColor = (status: BookingStatus) => {
    const colors: Record<BookingStatus, string> = {
      pending: "#D97706",
      accepted: "#2563EB",
      in_progress: "#7C3AED",
      completed: "#16A34A",
      rejected: "#DC2626",
      cancelled: "#64748B",
    };

    return colors[status];
  };

  const renderActions = (booking: Booking) => {
    const busy = updatingId === booking.id;

    if (busy) {
      return (
        <View style={styles.actionLoading}>
          <ActivityIndicator color="#2563EB" />
          <Text style={styles.loadingText}>Updating booking...</Text>
        </View>
      );
    }

    if (booking.status === "pending") {
      return (
        <View style={styles.actions}>
          <Pressable
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() =>
              confirmAction(
                booking,
                "accepted",
                "Accept Booking",
                "Do you want to accept this customer's booking?",
              )
            }
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.acceptText}>Accept</Text>
          </Pressable>

          <Pressable
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() =>
              confirmAction(
                booking,
                "rejected",
                "Reject Booking",
                "Are you sure you want to reject this booking?",
              )
            }
          >
            <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
            <Text style={styles.rejectText}>Reject</Text>
          </Pressable>
        </View>
      );
    }

    if (booking.status === "accepted") {
      return (
        <Pressable
          style={[styles.actionButton, styles.startButton]}
          onPress={() =>
            confirmAction(
              booking,
              "in_progress",
              "Start Job",
              "Are you ready to start this job?",
            )
          }
        >
          <Ionicons name="play-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.acceptText}>Start Job</Text>
        </Pressable>
      );
    }

    if (booking.status === "in_progress") {
      return (
        <Pressable
          style={[styles.actionButton, styles.completeButton]}
          onPress={() =>
            confirmAction(
              booking,
              "completed",
              "Complete Job",
              "Confirm that this job has been completed?",
            )
          }
        >
          <Ionicons
            name="checkmark-done-circle-outline"
            size={18}
            color="#FFFFFF"
          />
          <Text style={styles.acceptText}>Complete Job</Text>
        </Pressable>
      );
    }

    return (
      <Text style={styles.finishedText}>
        {booking.status === "completed"
          ? "This job is completed."
          : booking.status === "rejected"
            ? "This booking was rejected."
            : "This booking was cancelled."}
      </Text>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>SERVICE PROVIDER</Text>
            <Text style={styles.title}>My Bookings</Text>
            <Text style={styles.subtitle}>Manage your customer bookings</Text>
          </View>

          <Pressable
            style={styles.refreshButton}
            onPress={() => {
              setRefreshing(true);
              loadBookings(false);
            }}
          >
            <Ionicons name="refresh-outline" size={23} color="#0F172A" />
          </Pressable>
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{bookings.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: "#D97706" }]}>
              {pendingCount}
            </Text>
            <Text style={styles.summaryLabel}>Pending</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: "#2563EB" }]}>
              {acceptedCount}
            </Text>
            <Text style={styles.summaryLabel}>Accepted</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={[styles.summaryNumber, { color: "#7C3AED" }]}>
              {inProgressCount}
            </Text>
            <Text style={styles.summaryLabel}>In Progress</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterContainer}
        >
          {filters.map((item) => (
            <Pressable
              key={item.value}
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
            </Pressable>
          ))}
        </ScrollView>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Loading real bookings...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={42} color="#DC2626" />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => loadBookings()}
            >
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            style={styles.bookingScroll}
            contentContainerStyle={styles.bookingList}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadBookings(false);
                }}
              />
            }
          >
            {filteredBookings.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="calendar-outline" size={55} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No bookings found</Text>
                <Text style={styles.emptySubtitle}>
                  Customer booking requests will appear here.
                </Text>
              </View>
            ) : (
              filteredBookings.map((booking) => (
                <View key={booking.id} style={styles.bookingCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.customerInfo}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                          {getInitials(booking.customer_name)}
                        </Text>
                      </View>

                      <View style={styles.customerDetails}>
                        <Text style={styles.customerName}>
                          {booking.customer_name || "Customer"}
                        </Text>
                        <Text style={styles.serviceName}>
                          {booking.service_title}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            getStatusColor(booking.status) + "18",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: getStatusColor(booking.status) },
                        ]}
                      >
                        {getStatusLabel(booking.status)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="calendar-outline"
                      size={17}
                      color="#64748B"
                    />
                    <Text style={styles.detailText}>
                      {formatDate(booking.scheduled_at)}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="location-outline"
                      size={17}
                      color="#64748B"
                    />
                    <Text style={styles.detailText}>{booking.address}</Text>
                  </View>

                  <View style={styles.priceRow}>
                    <Text style={styles.priceLabel}>Booking price</Text>
                    <Text style={styles.price}>
                      {formatPrice(booking.price_etb)}
                    </Text>
                  </View>

                  {renderActions(booking)}

                  <Pressable
                    style={styles.detailsButton}
                    onPress={() =>
                      router.push({
                        pathname: "/provider-booking-details",
                        params: { id: booking.id },
                      })
                    }
                  >
                    <Text style={styles.detailsText}>View Booking Details</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={17}
                      color="#2563EB"
                    />
                  </Pressable>
                </View>
              ))
            )}
          </ScrollView>
        )}

        <ProviderBottomNav active="bookings" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrow: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  title: {
    color: "#0F172A",
    fontSize: 27,
    fontWeight: "800",
    marginTop: 5,
  },
  subtitle: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 4,
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  summary: {
    marginHorizontal: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    flexDirection: "row",
    justifyContent: "space-around",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  summaryItem: {
    alignItems: "center",
    flex: 1,
  },
  summaryNumber: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },
  summaryLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 5,
  },
  filterScroll: {
    flexGrow: 0,
    marginTop: 18,
    marginBottom: 10,
  },
  filterContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  activeFilter: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },
  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  activeFilterText: {
    color: "#FFFFFF",
  },
  bookingScroll: {
    flex: 1,
  },
  bookingList: {
    paddingHorizontal: 16,
    paddingTop: 5,
    paddingBottom: 25,
  },
  bookingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 8,
  },
  customerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#1D4ED8",
    fontWeight: "800",
    fontSize: 14,
  },
  customerDetails: {
    marginLeft: 11,
    flex: 1,
  },
  customerName: {
    color: "#0F172A",
    fontSize: 14,
    fontWeight: "700",
  },
  serviceName: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 9,
  },
  detailText: {
    color: "#475569",
    fontSize: 12,
    flex: 1,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 13,
    marginTop: 5,
    marginBottom: 14,
  },
  priceLabel: {
    color: "#64748B",
    fontSize: 12,
  },
  price: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "800",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    minHeight: 43,
    borderRadius: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
    gap: 7,
    flex: 1,
  },
  acceptButton: {
    backgroundColor: "#2563EB",
  },
  rejectButton: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  startButton: {
    backgroundColor: "#7C3AED",
  },
  completeButton: {
    backgroundColor: "#16A34A",
  },
  acceptText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  rejectText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },
  actionLoading: {
    minHeight: 43,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 8,
  },
  finishedText: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
    paddingVertical: 10,
  },
  detailsButton: {
    marginTop: 12,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  detailsText: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  errorText: {
    color: "#DC2626",
    fontSize: 14,
    textAlign: "center",
    marginTop: 12,
  },
  retryButton: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 10,
    marginTop: 16,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 65,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    color: "#0F172A",
    fontSize: 17,
    fontWeight: "700",
    marginTop: 15,
  },
  emptySubtitle: {
    color: "#64748B",
    fontSize: 13,
    textAlign: "center",
    marginTop: 7,
  },
});
