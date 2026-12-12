import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useBookings } from "../context/BookingContext";

export default function BookingDetails() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  const bookingId = id || "SVH-1001";

  const { getBooking } = useBookings();

  const booking = getBooking(bookingId);

  const service = booking?.service || "Computer Repair";
  const provider = booking?.provider || "Samuel Tech";
  const customer = booking?.customer || "Abdulsemed Emamu";
  const date = booking?.date || "Tuesday, September 29";
  const time = booking?.time || "10:30 AM";
  const location = booking?.location || "Wolkite, Ethiopia";
  const price = booking?.price || "$17";
  const status = booking?.status || "pending";

  const getStatusColor = () => {
    switch (status) {
      case "accepted":
        return "#2563EB";

      case "in_progress":
        return "#F59E0B";

      case "completed":
        return "#16A34A";

      case "cancelled":
        return "#DC2626";

      default:
        return "#F59E0B";
    }
  };

  const getStatusTitle = () => {
    switch (status) {
      case "accepted":
        return "Booking Accepted";

      case "in_progress":
        return "Service In Progress";

      case "completed":
        return "Service Completed";

      case "cancelled":
        return "Booking Cancelled";

      default:
        return "Waiting for Provider";
    }
  };

  const getStatusDescription = () => {
    switch (status) {
      case "accepted":
        return "Your service provider has accepted this booking.";

      case "in_progress":
        return "Your service provider has started working on your service.";

      case "completed":
        return "Your service has been completed successfully.";

      case "cancelled":
        return "This booking has been cancelled.";

      default:
        return "Your booking request has been sent to the service provider.";
    }
  };

  const getStepState = (
    step: "confirmed" | "accepted" | "started" | "completed"
  ) => {
    if (status === "cancelled") {
      return "cancelled";
    }

    if (step === "confirmed") {
      return "completed";
    }

    if (step === "accepted") {
      if (
        status === "accepted" ||
        status === "in_progress" ||
        status === "completed"
      ) {
        return "completed";
      }

      return "pending";
    }

    if (step === "started") {
      if (status === "in_progress" || status === "completed") {
        return "completed";
      }

      return "pending";
    }

    if (step === "completed") {
      if (status === "completed") {
        return "completed";
      }

      return "pending";
    }

    return "pending";
  };

  const statusColor = getStatusColor();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screen}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color="#0F172A"
            />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>
              Booking Details
            </Text>

            <Text style={styles.headerId}>
              #{bookingId}
            </Text>
          </View>

          <Pressable
            style={styles.helpButton}
            onPress={() => router.push("/chat")}
          >
            <Ionicons
              name="chatbubble-outline"
              size={20}
              color="#2563EB"
            />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* STATUS */}
          <View
            style={[
              styles.statusCard,
              {
                borderColor: `${statusColor}35`,
              },
            ]}
          >
            <View
              style={[
                styles.statusIcon,
                {
                  backgroundColor: `${statusColor}15`,
                },
              ]}
            >
              <Ionicons
                name={
                  status === "completed"
                    ? "checkmark-circle"
                    : status === "in_progress"
                    ? "play-circle"
                    : status === "accepted"
                    ? "checkmark"
                    : status === "cancelled"
                    ? "close-circle"
                    : "time-outline"
                }
                size={28}
                color={statusColor}
              />
            </View>

            <View style={styles.statusContent}>
              <Text
                style={[
                  styles.statusTitle,
                  { color: statusColor },
                ]}
              >
                {getStatusTitle()}
              </Text>

              <Text style={styles.statusDescription}>
                {getStatusDescription()}
              </Text>
            </View>
          </View>

          {/* SERVICE */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Service
            </Text>

            <View style={styles.serviceCard}>
              <View style={styles.serviceIcon}>
                <Ionicons
                  name="construct-outline"
                  size={27}
                  color="#2563EB"
                />
              </View>

              <View style={styles.serviceContent}>
                <Text style={styles.serviceName}>
                  {service}
                </Text>

                <Text style={styles.serviceProvider}>
                  {provider}
                </Text>

                <View style={styles.verifiedRow}>
                  <Ionicons
                    name="checkmark-circle"
                    size={15}
                    color="#16A34A"
                  />

                  <Text style={styles.verifiedText}>
                    Verified professional
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* APPOINTMENT */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Appointment
            </Text>

            <View style={styles.detailsCard}>
              <DetailRow
                icon="calendar-outline"
                title="Date"
                value={date}
              />

              <DetailRow
                icon="time-outline"
                title="Time"
                value={time}
              />

              <DetailRow
                icon="location-outline"
                title="Location"
                value={location}
              />
            </View>
          </View>

          {/* PROGRESS */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Booking progress
            </Text>

            <View style={styles.timelineCard}>
              <TimelineItem
                title="Booking confirmed"
                description="Your booking request was created."
                state={getStepState("confirmed")}
                last={false}
              />

              <TimelineItem
                title="Provider accepted"
                description="The professional accepted your booking."
                state={getStepState("accepted")}
                last={false}
              />

              <TimelineItem
                title="Service started"
                description="The professional started your service."
                state={getStepState("started")}
                last={false}
              />

              <TimelineItem
                title="Service completed"
                description="Your service has been completed."
                state={getStepState("completed")}
                last={true}
              />
            </View>
          </View>

          {/* PAYMENT */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Payment summary
            </Text>

            <View style={styles.paymentCard}>
              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>
                  Service
                </Text>

                <Text style={styles.paymentValue}>
                  $15.00
                </Text>
              </View>

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>
                  Platform fee
                </Text>

                <Text style={styles.paymentValue}>
                  $2.00
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.paymentRow}>
                <Text style={styles.totalLabel}>
                  Total
                </Text>

                <Text style={styles.totalValue}>
                  {price}
                </Text>
              </View>
            </View>
          </View>

          {/* SECURITY */}
          <View style={styles.securityCard}>
            <View style={styles.securityIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={21}
                color="#16A34A"
              />
            </View>

            <View style={styles.securityContent}>
              <Text style={styles.securityTitle}>
                Your booking is protected
              </Text>

              <Text style={styles.securityText}>
                Keep communication and payments inside ServiHub
                whenever possible.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* BOTTOM ACTION */}
        {status !== "completed" &&
          status !== "cancelled" && (
            <View style={styles.bottomBar}>
              <Pressable
                style={styles.messageButton}
                onPress={() => router.push("/chat")}
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={21}
                  color="#2563EB"
                />

                <Text style={styles.messageText}>
                  Message {provider}
                </Text>
              </Pressable>

              {status === "in_progress" ? (
                <Pressable
                  style={styles.trackButton}
                  onPress={() =>
                    router.push({
                      pathname: "/booking-tracking",
                      params: {
                        id: bookingId,
                      },
                    })
                  }
                >
                  <Ionicons
                    name="navigate-outline"
                    size={21}
                    color="#FFFFFF"
                  />

                  <Text style={styles.trackText}>
                    Track
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  style={styles.trackButton}
                  onPress={() =>
                    router.push({
                      pathname: "/booking-tracking",
                      params: {
                        id: bookingId,
                      },
                    })
                  }
                >
                  <Ionicons
                    name="eye-outline"
                    size={21}
                    color="#FFFFFF"
                  />

                  <Text style={styles.trackText}>
                    Track
                  </Text>
                </Pressable>
              )}
            </View>
          )}

        {/* COMPLETED */}
        {status === "completed" && (
          <View style={styles.bottomBarSingle}>
            <Ionicons
              name="checkmark-circle"
              size={23}
              color="#16A34A"
            />

            <Text style={styles.completedText}>
              Service completed successfully
            </Text>
          </View>
        )}

        {/* CANCELLED */}
        {status === "cancelled" && (
          <View style={styles.bottomBarSingleCancelled}>
            <Ionicons
              name="close-circle"
              size={23}
              color="#DC2626"
            />

            <Text style={styles.cancelledText}>
              This booking has been cancelled
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

/* =====================================================
   DETAIL ROW
===================================================== */

function DetailRow({
  icon,
  title,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons
          name={icon}
          size={19}
          color="#2563EB"
        />
      </View>

      <View style={styles.detailContent}>
        <Text style={styles.detailTitle}>
          {title}
        </Text>

        <Text style={styles.detailValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

/* =====================================================
   TIMELINE ITEM
===================================================== */

function TimelineItem({
  title,
  description,
  state,
  last,
}: {
  title: string;
  description: string;
  state: "completed" | "pending" | "cancelled";
  last: boolean;
}) {
  const completed = state === "completed";
  const cancelled = state === "cancelled";

  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineLeft}>
        <View
          style={[
            styles.timelineCircle,
            completed && styles.timelineCircleCompleted,
            cancelled && styles.timelineCircleCancelled,
          ]}
        >
          <Ionicons
            name={
              completed
                ? "checkmark"
                : cancelled
                ? "close"
                : "ellipse-outline"
            }
            size={15}
            color={
              completed
                ? "#FFFFFF"
                : cancelled
                ? "#FFFFFF"
                : "#94A3B8"
            }
          />
        </View>

        {!last && (
          <View
            style={[
              styles.timelineLine,
              completed && styles.timelineLineCompleted,
            ]}
          />
        )}
      </View>

      <View style={styles.timelineContent}>
        <Text
          style={[
            styles.timelineTitle,
            completed && styles.timelineTitleCompleted,
          ]}
        >
          {title}
        </Text>

        <Text style={styles.timelineDescription}>
          {description}
        </Text>
      </View>
    </View>
  );
}

/* =====================================================
   STYLES
===================================================== */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  screen: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingBottom: 145,
  },

  /* Header */

  header: {
    height: 72,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  headerCenter: {
    flex: 1,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },

  headerId: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },

  helpButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },

  /* Status */

  statusCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 17,
    marginTop: 20,
    borderWidth: 1,
  },

  statusIcon: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  statusContent: {
    flex: 1,
  },

  statusTitle: {
    fontSize: 16,
    fontWeight: "900",
  },

  statusDescription: {
    fontSize: 12.5,
    lineHeight: 18,
    color: "#64748B",
    marginTop: 5,
  },

  /* Sections */

  section: {
    marginTop: 25,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 11,
  },

  /* Service */

  serviceCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  serviceIcon: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  serviceContent: {
    flex: 1,
  },

  serviceName: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },

  serviceProvider: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },

  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },

  verifiedText: {
    fontSize: 11.5,
    color: "#16A34A",
    fontWeight: "700",
    marginLeft: 4,
  },

  /* Details */

  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  detailIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  detailContent: {
    flex: 1,
  },

  detailTitle: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "700",
  },

  detailValue: {
    fontSize: 13.5,
    color: "#0F172A",
    fontWeight: "800",
    marginTop: 2,
  },

  /* Timeline */

  timelineCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  timelineItem: {
    flexDirection: "row",
    minHeight: 72,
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
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },

  timelineCircleCompleted: {
    backgroundColor: "#16A34A",
    borderColor: "#16A34A",
  },

  timelineCircleCancelled: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },

  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 3,
  },

  timelineLineCompleted: {
    backgroundColor: "#86EFAC",
  },

  timelineContent: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 14,
  },

  timelineTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: "#94A3B8",
  },

  timelineTitleCompleted: {
    color: "#0F172A",
  },

  timelineDescription: {
    fontSize: 11.5,
    lineHeight: 17,
    color: "#94A3B8",
    marginTop: 3,
  },

  /* Payment */

  paymentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  paymentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  paymentLabel: {
    fontSize: 13,
    color: "#64748B",
  },

  paymentValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
  },

  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 13,
  },

  totalLabel: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
  },

  totalValue: {
    fontSize: 17,
    fontWeight: "900",
    color: "#2563EB",
  },

  /* Security */

  securityCard: {
    flexDirection: "row",
    backgroundColor: "#F0FDF4",
    borderRadius: 18,
    padding: 16,
    marginTop: 25,
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },

  securityIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  securityContent: {
    flex: 1,
  },

  securityTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#166534",
  },

  securityText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#4D7C0F",
    marginTop: 3,
  },

  /* Bottom */

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    flexDirection: "row",
    gap: 10,
  },

  messageButton: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  messageText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#2563EB",
    marginLeft: 6,
  },

  trackButton: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  trackText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#FFFFFF",
    marginLeft: 6,
  },

  bottomBarSingle: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 78,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  completedText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#16A34A",
    marginLeft: 7,
  },

  bottomBarSingleCancelled: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 78,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  cancelledText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#DC2626",
    marginLeft: 7,
  },
});