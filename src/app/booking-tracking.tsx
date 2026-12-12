import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { apiRequest, getAuthToken } from "../lib/api";

const C = {
  blue: "#2563EB",
  pale: "#EFF6FF",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  text: "#0F172A",
  sub: "#64748B",
  border: "#E2E8F0",
  green: "#16A34A",
  red: "#DC2626",
  amber: "#D97706",
};

type BookingStatus =
  | "pending"
  | "accepted"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

type ApiBooking = {
  id: string;
  status: BookingStatus;
  service_title?: string;
  scheduled_at?: string;
  address?: string;
  phone?: string;
  notes?: string | null;
  price_etb?: string | number;
  business_name?: string;
  created_at?: string;
};

type MineResponse = {
  bookings: ApiBooking[];
};

type StatusResponse = {
  booking: ApiBooking;
};

const statusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const progressSteps: {
  status: BookingStatus;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    status: "pending",
    title: "Booking submitted",
    description: "Your booking request has been created.",
    icon: "checkmark",
  },
  {
    status: "accepted",
    title: "Provider accepted",
    description: "The provider has accepted your request.",
    icon: "person",
  },
  {
    status: "in_progress",
    title: "Service started",
    description: "Your requested service is in progress.",
    icon: "construct",
  },
  {
    status: "completed",
    title: "Service completed",
    description: "The provider has completed the service.",
    icon: "checkmark-done",
  },
];

export default function BookingTrackingScreen() {
  const params = useLocalSearchParams<{
    bookingId?: string;
    providerName?: string;
    service?: string;
  }>();

  const bookingId = params.bookingId || "";

  const [booking, setBooking] = useState<ApiBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  const loadBooking = useCallback(
    async (silent = false) => {
      if (!bookingId) {
        setError("Booking ID is missing. Please open this booking again.");
        setLoading(false);
        return;
      }

      try {
        if (!silent) setLoading(true);

        const token = await getAuthToken();

        if (!token) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const response = await apiRequest<MineResponse>(
          "/bookings/mine",
          {},
          token,
        );

        const foundBooking = response.bookings?.find(
          (item) => item.id === bookingId,
        );

        if (!foundBooking) {
          setBooking(null);
          setError("This booking could not be found in your account.");
          return;
        }

        setBooking(foundBooking);
        setError("");
      } catch (err) {
        if (!silent) {
          setError(
            err instanceof Error ? err.message : "Could not load your booking.",
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [bookingId],
  );

  useEffect(() => {
    void loadBooking();

    const interval = setInterval(() => {
      void loadBooking(true);
    }, 10000);

    return () => clearInterval(interval);
  }, [loadBooking]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadBooking(true);
  };

  const handleCancel = () => {
    if (!booking) return;

    if (booking.status !== "pending" && booking.status !== "accepted") {
      Alert.alert(
        "Booking unavailable",
        "This booking can no longer be cancelled.",
      );
      return;
    }

    Alert.alert(
      "Cancel booking",
      "Are you sure you want to cancel this booking?",
      [
        { text: "Keep booking", style: "cancel" },
        {
          text: "Cancel booking",
          style: "destructive",
          onPress: () => {
            void confirmCancel();
          },
        },
      ],
    );
  };

  const confirmCancel = async () => {
    try {
      setCancelling(true);

      const token = await getAuthToken();

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await apiRequest<StatusResponse>(
        `/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: "cancelled" }),
        },
        token,
      );

      setBooking(response.booking);

      Alert.alert(
        "Booking cancelled",
        "Your booking has been cancelled successfully.",
      );
    } catch (err) {
      Alert.alert(
        "Cancellation failed",
        err instanceof Error ? err.message : "Could not cancel this booking.",
      );
    } finally {
      setCancelling(false);
    }
  };

  const providerName =
    booking?.business_name || params.providerName || "Service provider";

  const service = booking?.service_title || params.service || "Service";

  const status = booking?.status || "pending";
  const isCancelled = status === "cancelled";
  const isRejected = status === "rejected";
  const isFinished = status === "completed" || isCancelled || isRejected;

  const currentStep = progressSteps.findIndex((step) => step.status === status);

  const scheduledDate = booking?.scheduled_at
    ? new Date(booking.scheduled_at).toLocaleString()
    : "Not available";

  const price = booking?.price_etb
    ? `${Number(booking.price_etb).toLocaleString()} ETB`
    : "Not available";

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={C.blue} />
        <Text style={styles.loadingText}>Loading your booking...</Text>
      </SafeAreaView>
    );
  }

  if (!booking) {
    return (
      <SafeAreaView style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={52} color={C.red} />
        <Text style={styles.errorTitle}>Booking unavailable</Text>
        <Text style={styles.errorText}>
          {error || "We could not find this booking."}
        </Text>
        <Pressable style={styles.primaryButton} onPress={() => router.back()}>
          <Text style={styles.primaryButtonText}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable style={styles.headerButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Track Service</Text>
          <Text style={styles.bookingId}>
            Booking #{booking.id.slice(0, 8)}
          </Text>
        </View>

        <Pressable
          style={styles.headerButton}
          onPress={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={C.blue} />
          ) : (
            <Ionicons name="refresh-outline" size={22} color={C.blue} />
          )}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View
          style={[
            styles.statusCard,
            isCancelled && styles.cancelledCard,
            isRejected && styles.cancelledCard,
          ]}
        >
          <View style={styles.statusIcon}>
            <View
              style={[
                styles.statusCircle,
                (isCancelled || isRejected) && styles.redCircle,
                status === "completed" && styles.greenCircle,
              ]}
            >
              <Ionicons
                name={
                  isCancelled || isRejected
                    ? "close-circle"
                    : status === "completed"
                      ? "checkmark-done"
                      : "calendar"
                }
                size={26}
                color={C.white}
              />
            </View>
          </View>

          <View style={styles.statusContent}>
            <Text
              style={[
                styles.statusLabel,
                (isCancelled || isRejected) && { color: C.red },
                status === "pending" && { color: C.amber },
              ]}
            >
              {statusLabels[status].toUpperCase()}
            </Text>

            <Text style={styles.statusTitle}>
              {isCancelled
                ? "Booking cancelled"
                : isRejected
                  ? "Booking rejected"
                  : status === "pending"
                    ? "Waiting for confirmation"
                    : status === "accepted"
                      ? "Provider accepted your booking"
                      : status === "in_progress"
                        ? "Your service is in progress"
                        : "Service completed"}
            </Text>

            <Text style={styles.statusSubtitle}>
              {isCancelled
                ? "This booking has been cancelled."
                : isRejected
                  ? "The provider rejected this booking."
                  : status === "pending"
                    ? "Your request is waiting for the provider."
                    : status === "accepted"
                      ? "Your provider has confirmed the booking."
                      : status === "in_progress"
                        ? "The provider is currently working on your service."
                        : "Your service has been completed."}
            </Text>
          </View>
        </View>

        <View style={styles.refreshNotice}>
          <Ionicons name="sync-outline" size={16} color={C.blue} />
          <Text style={styles.refreshNoticeText}>
            Booking status refreshes automatically every 10 seconds.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your professional</Text>

          <View style={styles.providerCard}>
            <View style={styles.providerAvatar}>
              <Text style={styles.avatarText}>
                {providerName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join("") || "SP"}
              </Text>
            </View>

            <View style={styles.providerInfo}>
              <Text style={styles.providerName}>{providerName}</Text>
              <Text style={styles.providerJob}>{service}</Text>
              <Text style={styles.providerCaption}>
                Your selected service provider
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service progress</Text>

          <View style={styles.timeline}>
            {progressSteps.map((step, index) => {
              const completed =
                !isCancelled &&
                !isRejected &&
                currentStep >= index &&
                currentStep >= 0;

              const active =
                !isCancelled && !isRejected && currentStep === index;

              return (
                <View key={step.status} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.timelineCircle,
                        completed && styles.timelineCircleCompleted,
                        active && styles.timelineCircleActive,
                      ]}
                    >
                      <Ionicons
                        name={step.icon}
                        size={15}
                        color={completed ? C.white : "#94A3B8"}
                      />
                    </View>

                    {index < progressSteps.length - 1 && (
                      <View
                        style={[
                          styles.timelineLine,
                          currentStep > index &&
                            !isCancelled &&
                            !isRejected &&
                            styles.timelineLineCompleted,
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.timelineContent}>
                    <View style={styles.currentRow}>
                      <Text
                        style={[
                          styles.timelineTitle,
                          completed && styles.timelineTitleCompleted,
                        ]}
                      >
                        {step.title}
                      </Text>

                      {active && (
                        <View style={styles.currentBadge}>
                          <Text style={styles.currentBadgeText}>CURRENT</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.timelineSubtitle}>
                      {step.description}
                    </Text>
                  </View>
                </View>
              );
            })}

            {isCancelled && (
              <Text style={styles.terminalNotice}>
                This booking was cancelled.
              </Text>
            )}

            {isRejected && (
              <Text style={styles.terminalNotice}>
                This booking was rejected by the provider.
              </Text>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking summary</Text>

          <View style={styles.summaryCard}>
            <SummaryRow
              icon="construct-outline"
              label="Service"
              value={service}
            />

            <SummaryRow
              icon="person-outline"
              label="Provider"
              value={providerName}
            />

            <SummaryRow
              icon="calendar-outline"
              label="Date and time"
              value={scheduledDate}
            />

            <SummaryRow
              icon="location-outline"
              label="Address"
              value={booking.address || "Not provided"}
            />

            <SummaryRow
              icon="call-outline"
              label="Contact phone"
              value={booking.phone || "Not provided"}
            />

            <SummaryRow
              icon="card-outline"
              label="Estimated payment"
              value={price}
              last={!booking.notes}
            />

            {booking.notes ? (
              <SummaryRow
                icon="document-text-outline"
                label="Additional notes"
                value={booking.notes}
                last
              />
            ) : null}
          </View>
        </View>

        <View style={styles.supportCard}>
          <Ionicons name="shield-checkmark" size={24} color={C.blue} />
          <View style={styles.supportContent}>
            <Text style={styles.supportTitle}>Need help?</Text>
            <Text style={styles.supportText}>
              Contact support if you need assistance with your booking.
            </Text>
          </View>
        </View>

        {!isFinished && (
          <Pressable
            style={[styles.cancelButton, cancelling && styles.disabledButton]}
            onPress={handleCancel}
            disabled={cancelling}
          >
            {cancelling ? (
              <ActivityIndicator color={C.red} />
            ) : (
              <>
                <Ionicons name="close-circle-outline" size={19} color={C.red} />
                <Text style={styles.cancelText}>Cancel booking</Text>
              </>
            )}
          </Pressable>
        )}

        <View style={{ height: 35 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <>
      <View style={styles.summaryRow}>
        <View style={styles.summaryIcon}>
          <Ionicons name={icon} size={19} color={C.blue} />
        </View>
        <View style={styles.summaryContent}>
          <Text style={styles.summaryLabel}>{label}</Text>
          <Text style={styles.summaryValue}>{value}</Text>
        </View>
      </View>
      {!last && <View style={styles.summaryDivider} />}
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.bg },
  centered: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: C.sub,
    fontSize: 14,
  },
  errorTitle: {
    marginTop: 14,
    fontSize: 19,
    fontWeight: "800",
    color: C.text,
  },
  errorText: {
    marginTop: 8,
    fontSize: 13,
    color: C.sub,
    textAlign: "center",
    lineHeight: 20,
  },
  primaryButton: {
    marginTop: 20,
    paddingHorizontal: 25,
    paddingVertical: 13,
    backgroundColor: C.blue,
    borderRadius: 12,
  },
  primaryButtonText: {
    color: C.white,
    fontWeight: "800",
  },
  header: {
    height: 64,
    paddingHorizontal: 18,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  headerCenter: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
  },
  bookingId: {
    marginTop: 2,
    fontSize: 10,
    fontWeight: "600",
    color: C.sub,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  statusCard: {
    backgroundColor: C.pale,
    borderWidth: 1,
    borderColor: "#DBEAFE",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  cancelledCard: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  statusIcon: { marginRight: 14 },
  statusCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  redCircle: { backgroundColor: C.red },
  greenCircle: { backgroundColor: C.green },
  statusContent: { flex: 1 },
  statusLabel: {
    fontSize: 10,
    fontWeight: "900",
    color: C.green,
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: C.text,
  },
  statusSubtitle: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 18,
    color: C.sub,
  },
  refreshNotice: {
    marginTop: 12,
    padding: 12,
    backgroundColor: C.white,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  refreshNoticeText: {
    flex: 1,
    fontSize: 11,
    color: C.sub,
  },
  section: { marginTop: 22 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
    marginBottom: 11,
  },
  providerCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  providerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "900",
    color: C.blue,
  },
  providerInfo: { flex: 1 },
  providerName: {
    fontSize: 15,
    fontWeight: "800",
    color: C.text,
  },
  providerJob: {
    marginTop: 4,
    fontSize: 12,
    color: C.sub,
  },
  providerCaption: {
    marginTop: 5,
    fontSize: 10,
    color: C.green,
  },
  timeline: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
  },
  timelineItem: {
    flexDirection: "row",
    minHeight: 68,
  },
  timelineLeft: {
    width: 34,
    alignItems: "center",
  },
  timelineCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  timelineCircleCompleted: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  timelineCircleActive: {
    backgroundColor: C.blue,
    borderColor: C.blue,
  },
  timelineLine: {
    position: "absolute",
    top: 27,
    bottom: -2,
    width: 2,
    backgroundColor: C.border,
  },
  timelineLineCompleted: {
    backgroundColor: "#BBF7D0",
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 17,
  },
  currentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 5,
  },
  timelineTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: C.sub,
  },
  timelineTitleCompleted: {
    color: C.text,
    fontWeight: "800",
  },
  timelineSubtitle: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 16,
    color: "#94A3B8",
  },
  currentBadge: {
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  currentBadgeText: {
    fontSize: 8,
    fontWeight: "900",
    color: C.blue,
  },
  terminalNotice: {
    marginTop: 8,
    color: C.red,
    fontWeight: "700",
    fontSize: 12,
  },
  summaryCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 15,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
  summaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  summaryContent: { flex: 1 },
  summaryLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#94A3B8",
  },
  summaryValue: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "700",
    color: C.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
  },
  supportCard: {
    marginTop: 20,
    padding: 15,
    borderRadius: 18,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: "row",
    gap: 12,
  },
  supportContent: { flex: 1 },
  supportTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: C.text,
  },
  supportText: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: C.sub,
  },
  cancelButton: {
    marginTop: 20,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FEF2F2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  disabledButton: { opacity: 0.6 },
  cancelText: {
    fontSize: 13,
    fontWeight: "800",
    color: C.red,
  },
});
