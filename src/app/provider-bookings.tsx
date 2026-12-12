import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import ProviderBottomNav from "../components/ProviderBottomNav";

type BookingStatus = "pending" | "accepted";

type Booking = {
  id: string;
  customer: string;
  initials: string;
  service: string;
  date: string;
  time: string;
  location: string;
  price: string;
  distance: string;
  status: BookingStatus;
};

const initialBookings: Booking[] = [
  {
    id: "SVH-1001",
    customer: "Abdulsemed Emamu",
    initials: "AE",
    service: "Computer Repair",
    date: "Today",
    time: "10:30 AM",
    location: "Wolkite",
    price: "$15",
    distance: "1.8 km",
    status: "pending",
  },
  {
    id: "SVH-1002",
    customer: "Hanna Bekele",
    initials: "HB",
    service: "Phone Screen Repair",
    date: "Today",
    time: "01:30 PM",
    location: "Wolkite",
    price: "$25",
    distance: "2.4 km",
    status: "pending",
  },
  {
    id: "SVH-1003",
    customer: "Yonas Tesfaye",
    initials: "YT",
    service: "Software Installation",
    date: "Tomorrow",
    time: "09:00 AM",
    location: "Wolkite",
    price: "$12",
    distance: "3.1 km",
    status: "accepted",
  },
  {
    id: "SVH-1004",
    customer: "Meron Alemu",
    initials: "MA",
    service: "Laptop Maintenance",
    date: "Tomorrow",
    time: "02:00 PM",
    location: "Wolkite",
    price: "$20",
    distance: "1.2 km",
    status: "pending",
  },
];

type Filter = "all" | "pending" | "accepted";

export default function ProviderBookings() {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [filter, setFilter] = useState<Filter>("all");

  const filteredBookings = useMemo(() => {
    if (filter === "all") {
      return bookings;
    }

    return bookings.filter((booking) => booking.status === filter);
  }, [bookings, filter]);

  const pendingCount = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const acceptedCount = bookings.filter(
    (booking) => booking.status === "accepted"
  ).length;

  const handleAccept = (id: string) => {
    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking.id === id
          ? {
              ...booking,
              status: "accepted",
            }
          : booking
      )
    );

    Alert.alert(
      "Booking Accepted",
      "The customer has been notified that you accepted the booking."
    );
  };

  const handleDecline = (id: string) => {
    Alert.alert(
      "Decline Booking",
      "Are you sure you want to decline this booking?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Decline",
          style: "destructive",
          onPress: () => {
            setBookings((currentBookings) =>
              currentBookings.filter((booking) => booking.id !== id)
            );

            Alert.alert(
              "Booking Declined",
              "The booking request has been removed."
            );
          },
        },
      ]
    );
  };

  const openBookingDetails = (booking: Booking) => {
    router.push({
      pathname: "/provider-booking-details",
      params: {
        id: booking.id,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>SERVICE PROVIDER</Text>
            <Text style={styles.title}>Booking Requests</Text>
          </View>

          <Pressable
            style={styles.notificationButton}
            onPress={() => router.push("/provider-notifications")}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color="#0F172A"
            />

            {pendingCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {pendingCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* OVERVIEW */}
          <View style={styles.overviewCard}>
            <View style={styles.overviewIcon}>
              <Ionicons
                name="calendar-outline"
                size={26}
                color="#2563EB"
              />
            </View>

            <View style={styles.overviewContent}>
              <Text style={styles.overviewTitle}>
                Manage your bookings
              </Text>

              <Text style={styles.overviewText}>
                Review requests, accept jobs, and manage your
                upcoming services.
              </Text>
            </View>
          </View>

          {/* STATS */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: "#FFF7ED",
                  },
                ]}
              >
                <Ionicons
                  name="time-outline"
                  size={20}
                  color="#F59E0B"
                />
              </View>

              <Text style={styles.statNumber}>
                {pendingCount}
              </Text>

              <Text style={styles.statLabel}>Pending</Text>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: "#EFF6FF",
                  },
                ]}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={20}
                  color="#2563EB"
                />
              </View>

              <Text style={styles.statNumber}>
                {acceptedCount}
              </Text>

              <Text style={styles.statLabel}>Accepted</Text>
            </View>

            <View style={styles.statCard}>
              <View
                style={[
                  styles.statIcon,
                  {
                    backgroundColor: "#F0FDF4",
                  },
                ]}
              >
                <Ionicons
                  name="layers-outline"
                  size={20}
                  color="#16A34A"
                />
              </View>

              <Text style={styles.statNumber}>
                {bookings.length}
              </Text>

              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>

          {/* FILTERS */}
          <View style={styles.filterSection}>
            <Text style={styles.sectionTitle}>
              Your Bookings
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
            >
              <FilterButton
                title="All"
                active={filter === "all"}
                count={bookings.length}
                onPress={() => setFilter("all")}
              />

              <FilterButton
                title="Pending"
                active={filter === "pending"}
                count={pendingCount}
                onPress={() => setFilter("pending")}
              />

              <FilterButton
                title="Accepted"
                active={filter === "accepted"}
                count={acceptedCount}
                onPress={() => setFilter("accepted")}
              />
            </ScrollView>
          </View>

          {/* BOOKING LIST */}
          <View style={styles.bookingList}>
            {filteredBookings.length === 0 ? (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="calendar-clear-outline"
                    size={32}
                    color="#94A3B8"
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  No bookings found
                </Text>

                <Text style={styles.emptyText}>
                  There are no bookings in this category right now.
                </Text>
              </View>
            ) : (
              filteredBookings.map((booking) => (
                <Pressable
                  key={booking.id}
                  style={({ pressed }) => [
                    styles.bookingCard,
                    pressed && styles.bookingCardPressed,
                  ]}
                  onPress={() => openBookingDetails(booking)}
                >
                  {/* CARD HEADER */}
                  <View style={styles.cardHeader}>
                    <View style={styles.customerSection}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>
                          {booking.initials}
                        </Text>
                      </View>

                      <View style={styles.customerInfo}>
                        <Text style={styles.customerName}>
                          {booking.customer}
                        </Text>

                        <Text style={styles.bookingId}>
                          #{booking.id}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        booking.status === "pending"
                          ? styles.pendingBadge
                          : styles.acceptedBadge,
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          booking.status === "pending"
                            ? styles.pendingDot
                            : styles.acceptedDot,
                        ]}
                      />

                      <Text
                        style={[
                          styles.statusText,
                          booking.status === "pending"
                            ? styles.pendingText
                            : styles.acceptedText,
                        ]}
                      >
                        {booking.status === "pending"
                          ? "Pending"
                          : "Accepted"}
                      </Text>
                    </View>
                  </View>

                  {/* SERVICE */}
                  <View style={styles.serviceRow}>
                    <View style={styles.serviceIcon}>
                      <Ionicons
                        name={
                          booking.service.includes("Phone")
                            ? "phone-portrait-outline"
                            : booking.service.includes("Software")
                            ? "code-slash-outline"
                            : booking.service.includes("Laptop")
                            ? "laptop-outline"
                            : "desktop-outline"
                        }
                        size={23}
                        color="#2563EB"
                      />
                    </View>

                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName}>
                        {booking.service}
                      </Text>

                      <View style={styles.locationRow}>
                        <Ionicons
                          name="location-outline"
                          size={14}
                          color="#64748B"
                        />

                        <Text style={styles.locationText}>
                          {booking.location}
                        </Text>

                        <View style={styles.smallDot} />

                        <Text style={styles.locationText}>
                          {booking.distance}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.price}>
                      {booking.price}
                    </Text>
                  </View>

                  {/* DATE / TIME */}
                  <View style={styles.appointmentRow}>
                    <View style={styles.appointmentItem}>
                      <View style={styles.appointmentIcon}>
                        <Ionicons
                          name="calendar-outline"
                          size={16}
                          color="#2563EB"
                        />
                      </View>

                      <View>
                        <Text style={styles.appointmentLabel}>
                          DATE
                        </Text>

                        <Text style={styles.appointmentValue}>
                          {booking.date}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.appointmentItem}>
                      <View style={styles.appointmentIcon}>
                        <Ionicons
                          name="time-outline"
                          size={16}
                          color="#2563EB"
                        />
                      </View>

                      <View>
                        <Text style={styles.appointmentLabel}>
                          TIME
                        </Text>

                        <Text style={styles.appointmentValue}>
                          {booking.time}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* VIEW DETAILS */}
                  <View style={styles.viewDetailsRow}>
                    <Text style={styles.viewDetailsText}>
                      View booking details
                    </Text>

                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color="#2563EB"
                    />
                  </View>

                  {/* ACTIONS */}
                  {booking.status === "pending" && (
                    <View style={styles.actionRow}>
                      <Pressable
                        style={styles.declineButton}
                        onPress={(event) => {
                          event.stopPropagation();
                          handleDecline(booking.id);
                        }}
                      >
                        <Ionicons
                          name="close-outline"
                          size={19}
                          color="#DC2626"
                        />

                        <Text style={styles.declineText}>
                          Decline
                        </Text>
                      </Pressable>

                      <Pressable
                        style={styles.acceptButton}
                        onPress={(event) => {
                          event.stopPropagation();
                          handleAccept(booking.id);
                        }}
                      >
                        <Ionicons
                          name="checkmark-outline"
                          size={19}
                          color="#FFFFFF"
                        />

                        <Text style={styles.acceptText}>
                          Accept
                        </Text>
                      </Pressable>
                    </View>
                  )}

                  {booking.status === "accepted" && (
                    <View style={styles.acceptedAction}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color="#16A34A"
                      />

                      <Text style={styles.acceptedActionText}>
                        Booking accepted • Tap to view details
                      </Text>
                    </View>
                  )}
                </Pressable>
              ))
            )}
          </View>

          {/* INFO */}
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#2563EB"
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>
                Keep your response time fast
              </Text>

              <Text style={styles.infoText}>
                Responding quickly to booking requests can
                improve your provider performance and customer
                satisfaction.
              </Text>
            </View>
          </View>

          <View style={styles.bottomSpace} />
        </ScrollView>

        {/* SHARED PROVIDER NAVIGATION */}
        <ProviderBottomNav active="bookings" />
      </View>
    </SafeAreaView>
  );
}

/* =========================================================
   FILTER BUTTON
========================================================= */

type FilterButtonProps = {
  title: string;
  active: boolean;
  count: number;
  onPress: () => void;
};

function FilterButton({
  title,
  active,
  count,
  onPress,
}: FilterButtonProps) {
  return (
    <Pressable
      style={[
        styles.filterButton,
        active && styles.filterButtonActive,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.filterText,
          active && styles.filterTextActive,
        ]}
      >
        {title}
      </Text>

      <View
        style={[
          styles.filterCount,
          active && styles.filterCountActive,
        ]}
      >
        <Text
          style={[
            styles.filterCountText,
            active && styles.filterCountTextActive,
          ]}
        >
          {count}
        </Text>
      </View>
    </Pressable>
  );
}

/* =========================================================
   STYLES
========================================================= */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 17,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2563EB",
    letterSpacing: 1.1,
    marginBottom: 4,
  },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0F172A",
  },

  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  notificationBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "900",
  },

  scrollContent: {
    padding: 18,
    paddingBottom: 120,
  },

  overviewCard: {
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    marginBottom: 18,
  },

  overviewIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  overviewContent: {
    flex: 1,
  },

  overviewTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },

  overviewText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 25,
  },

  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 7,
  },

  statNumber: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
  },

  statLabel: {
    marginTop: 2,
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },

  filterSection: {
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    marginBottom: 12,
  },

  filterScroll: {
    gap: 9,
    paddingRight: 10,
  },

  filterButton: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  filterButtonActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  filterText: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "700",
  },

  filterTextActive: {
    color: "#FFFFFF",
  },

  filterCount: {
    minWidth: 21,
    height: 21,
    paddingHorizontal: 5,
    borderRadius: 10.5,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  filterCountActive: {
    backgroundColor: "rgba(255,255,255,0.2)",
  },

  filterCountText: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "800",
  },

  filterCountTextActive: {
    color: "#FFFFFF",
  },

  bookingList: {
    gap: 14,
  },

  bookingCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 21,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  bookingCardPressed: {
    opacity: 0.93,
    transform: [{ scale: 0.995 }],
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },

  customerSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  avatarText: {
    color: "#2563EB",
    fontSize: 15,
    fontWeight: "900",
  },

  customerInfo: {
    flex: 1,
  },

  customerName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },

  bookingId: {
    marginTop: 3,
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 5,
  },

  pendingBadge: {
    backgroundColor: "#FFF7ED",
  },

  acceptedBadge: {
    backgroundColor: "#F0FDF4",
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  pendingDot: {
    backgroundColor: "#F59E0B",
  },

  acceptedDot: {
    backgroundColor: "#16A34A",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  pendingText: {
    color: "#B45309",
  },

  acceptedText: {
    color: "#15803D",
  },

  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  serviceInfo: {
    flex: 1,
  },

  serviceName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 6,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  locationText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },

  smallDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#94A3B8",
    marginHorizontal: 2,
  },

  price: {
    fontSize: 17,
    color: "#2563EB",
    fontWeight: "900",
    marginLeft: 8,
  },

  appointmentRow: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 11,
    marginBottom: 12,
    gap: 12,
  },

  appointmentItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  appointmentIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  appointmentLabel: {
    fontSize: 8,
    color: "#94A3B8",
    fontWeight: "900",
    letterSpacing: 0.7,
    marginBottom: 2,
  },

  appointmentValue: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "700",
  },

  viewDetailsRow: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    marginBottom: 12,
    paddingTop: 10,
  },

  viewDetailsText: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "800",
  },

  actionRow: {
    flexDirection: "row",
    gap: 9,
  },

  declineButton: {
    flex: 1,
    height: 46,
    borderRadius: 13,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 5,
  },

  declineText: {
    fontSize: 13,
    color: "#DC2626",
    fontWeight: "800",
  },

  acceptButton: {
    flex: 1.4,
    height: 46,
    borderRadius: 13,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 5,
  },

  acceptText: {
    fontSize: 13,
    color: "#FFFFFF",
    fontWeight: "800",
  },

  acceptedAction: {
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },

  acceptedActionText: {
    fontSize: 11,
    color: "#15803D",
    fontWeight: "700",
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0F172A",
  },

  emptyText: {
    marginTop: 5,
    textAlign: "center",
    fontSize: 12,
    color: "#64748B",
    lineHeight: 18,
  },

  infoCard: {
    marginTop: 18,
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
  },

  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  infoContent: {
    flex: 1,
  },

  infoTitle: {
    fontSize: 13,
    color: "#0F172A",
    fontWeight: "800",
    marginBottom: 3,
  },

  infoText: {
    fontSize: 11,
    lineHeight: 17,
    color: "#64748B",
  },

  bottomSpace: {
    height: 15,
  },
});