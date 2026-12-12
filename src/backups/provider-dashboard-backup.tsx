import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

const STORAGE_KEY = "servihub_bookings";
const PROFILE_STORAGE_KEY = "servihub_provider_profile";

type BookingStatus =
  | "Pending"
  | "Accepted"
  | "Declined"
  | "On the way"
  | "In progress"
  | "Completed"
  | "Cancelled";

type Booking = {
  id: string;
  providerId?: string;
  providerName?: string;
  service?: string;
  price?: number | string;
  customerName?: string;
  phone?: string;
  address?: string;
  date?: string;
  time?: string;
  notes?: string;
  status?: BookingStatus | string;
};

type ProviderProfile = {
  providerId?: string;
  fullName?: string;
  businessName?: string;
  phone?: string;
  location?: string;
  category?: string;
  experience?: string;
  description?: string;
  applicationStatus?: string;
  verificationStatus?: string;
};

type FilterType = "All" | "Pending" | "Active" | "Completed";

const COLORS = {
  background: "#F5F7FB",
  white: "#FFFFFF",
  primary: "#3659E3",
  primaryLight: "#EAF0FF",
  text: "#172033",
  secondary: "#69758B",
  border: "#E8ECF3",
  green: "#15966A",
  greenLight: "#E5F7EF",
  orange: "#D97706",
  orangeLight: "#FFF3DB",
  red: "#DC4545",
  redLight: "#FFF0F0",
  purple: "#7856D9",
  purpleLight: "#F0EBFF",
};

const FILTERS: FilterType[] = ["All", "Pending", "Active", "Completed"];

function getStatusColor(status: string) {
  switch (status) {
    case "Pending":
      return {
        backgroundColor: COLORS.orangeLight,
        color: COLORS.orange,
      };

    case "Accepted":
    case "On the way":
      return {
        backgroundColor: COLORS.primaryLight,
        color: COLORS.primary,
      };

    case "In progress":
      return {
        backgroundColor: COLORS.purpleLight,
        color: COLORS.purple,
      };

    case "Completed":
      return {
        backgroundColor: COLORS.greenLight,
        color: COLORS.green,
      };

    case "Cancelled":
    case "Declined":
      return {
        backgroundColor: COLORS.redLight,
        color: COLORS.red,
      };

    default:
      return {
        backgroundColor: COLORS.border,
        color: COLORS.secondary,
      };
  }
}

function formatPrice(price: number | string | undefined) {
  if (price === undefined || price === null || price === "") {
    return "Price not set";
  }

  const parsed = Number(price);

  if (!Number.isFinite(parsed)) {
    return String(price);
  }

  return `ETB ${parsed.toFixed(2)}`;
}

function matchesFilter(booking: Booking, filter: FilterType) {
  const status = booking.status || "Pending";

  if (filter === "Pending") return status === "Pending";

  if (filter === "Active") {
    return ["Accepted", "On the way", "In progress"].includes(status);
  }

  if (filter === "Completed") return status === "Completed";

  return true;
}

export default function ProviderDashboard() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    providerId?: string;
    providerName?: string;
  }>();

  const routeProviderId =
    typeof params.providerId === "string" ? params.providerId : "";

  const routeProviderName =
    typeof params.providerName === "string" ? params.providerName.trim() : "";

  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<FilterType>("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const providerId = routeProviderId || profile?.providerId || "";

  const providerName =
    routeProviderName ||
    profile?.fullName ||
    profile?.businessName ||
    "Service Provider";

  const businessName =
    profile?.businessName ||
    profile?.category ||
    "Professional service provider";

  const loadDashboard = useCallback(async () => {
    try {
      const [savedProfile, savedBookings] = await Promise.all([
        AsyncStorage.getItem(PROFILE_STORAGE_KEY),
        AsyncStorage.getItem(STORAGE_KEY),
      ]);

      console.log("SAVED PROVIDER PROFILE:", savedProfile);

      // Load provider profile
      if (savedProfile) {
        try {
          const parsedProfile = JSON.parse(savedProfile);

          if (
            parsedProfile &&
            typeof parsedProfile === "object" &&
            !Array.isArray(parsedProfile)
          ) {
            setProfile(parsedProfile as ProviderProfile);
          } else {
            setProfile(null);
          }
        } catch (error) {
          console.error("Invalid provider profile:", error);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }

      // Load bookings without changing their storage structure
      if (savedBookings) {
        const parsedBookings = JSON.parse(savedBookings);

        if (!Array.isArray(parsedBookings)) {
          throw new Error("Saved bookings must be an array.");
        }

        const validBookings = parsedBookings.filter(
          (item): item is Booking =>
            item !== null &&
            typeof item === "object" &&
            typeof item.id === "string",
        );

        setBookings(validBookings);
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error("Dashboard loading error:", error);

      Alert.alert(
        "Unable to load dashboard",
        "Your saved information could not be loaded. Please refresh.",
      );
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

  const refresh = useCallback(() => {
    setRefreshing(true);
    void loadDashboard();
  }, [loadDashboard]);

  const updateBookingStatus = useCallback(
    async (booking: Booking, nextStatus: BookingStatus) => {
      if (updatingId) return;

      setUpdatingId(booking.id);

      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];

        if (!Array.isArray(parsed)) {
          throw new Error("Invalid booking data.");
        }

        const exists = parsed.some((item: Booking) => item?.id === booking.id);

        if (!exists) {
          throw new Error("Booking no longer exists.");
        }

        const updated = parsed.map((item: Booking) =>
          item?.id === booking.id ? { ...item, status: nextStatus } : item,
        );

        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

        setBookings(
          updated.filter(
            (item: unknown): item is Booking =>
              !!item &&
              typeof item === "object" &&
              typeof (item as Booking).id === "string",
          ),
        );

        Alert.alert(
          "Booking updated",
          `Booking ${booking.id} is now ${nextStatus}.`,
        );
      } catch (error) {
        console.error("Booking update error:", error);

        Alert.alert(
          "Update failed",
          "Could not update the booking. Please try again.",
        );

        await loadDashboard();
      } finally {
        setUpdatingId(null);
      }
    },
    [updatingId, loadDashboard],
  );

  const confirmDecline = (booking: Booking) => {
    Alert.alert(
      "Decline booking?",
      `Are you sure you want to decline ${
        booking.service || "this service"
      } for ${booking.customerName || "this customer"}?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Decline",
          style: "destructive",
          onPress: () => {
            void updateBookingStatus(booking, "Declined");
          },
        },
      ],
    );
  };

  const openTracking = (booking: Booking) => {
    router.push({
      pathname: "/booking-tracking",
      params: {
        bookingId: booking.id,
        providerId: booking.providerId || providerId,
        providerName: booking.providerName || providerName,
        service: booking.service || "",
        price: String(booking.price ?? ""),
        customerName: booking.customerName || "",
        phone: booking.phone || "",
        address: booking.address || "",
        date: booking.date || "",
        time: booking.time || "",
        notes: booking.notes || "",
        status: booking.status || "Pending",
      },
    });
  };

  // Keep older bookings without a provider ID visible.
  // Exclude bookings assigned to another provider.
  const providerBookings = bookings.filter((booking) => {
    if (!providerId || !booking.providerId) return true;

    return booking.providerId === providerId;
  });

  const visibleBookings = providerBookings.filter((booking) =>
    matchesFilter(booking, filter),
  );

  const pendingCount = providerBookings.filter(
    (booking) => (booking.status || "Pending") === "Pending",
  ).length;

  const activeCount = providerBookings.filter((booking) =>
    ["Accepted", "On the way", "In progress"].includes(booking.status || ""),
  ).length;

  const completedBookings = providerBookings.filter(
    (booking) => booking.status === "Completed",
  );

  const completedCount = completedBookings.length;

  const totalCompletedValue = completedBookings.reduce((total, booking) => {
    const price = Number(booking.price);
    return total + (Number.isFinite(price) ? price : 0);
  }, 0);

  const renderBooking = (booking: Booking) => {
    const status = booking.status || "Pending";
    const statusStyle = getStatusColor(status);
    const isUpdating = updatingId === booking.id;

    let nextAction: {
      label: string;
      status: BookingStatus;
    } | null = null;

    if (status === "Accepted") {
      nextAction = {
        label: "Start travel",
        status: "On the way",
      };
    } else if (status === "On the way") {
      nextAction = {
        label: "Start service",
        status: "In progress",
      };
    } else if (status === "In progress") {
      nextAction = {
        label: "Complete service",
        status: "Completed",
      };
    }

    return (
      <View key={booking.id} style={styles.bookingCard}>
        <View style={styles.cardTop}>
          <View style={styles.serviceIcon}>
            <Ionicons
              name="construct-outline"
              size={24}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.serviceInfo}>
            <Text style={styles.serviceName}>
              {booking.service || "Service request"}
            </Text>
            <Text style={styles.bookingId}>ID: {booking.id}</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {status}
            </Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.detailRow}>
          <Ionicons name="person-outline" size={17} color={COLORS.secondary} />
          <Text style={styles.detailText}>
            {booking.customerName || "Customer"}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons
            name="calendar-outline"
            size={17}
            color={COLORS.secondary}
          />
          <Text style={styles.detailText}>
            {booking.date || "Date not set"}
            {booking.time ? ` • ${booking.time}` : ""}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons
            name="location-outline"
            size={17}
            color={COLORS.secondary}
          />
          <Text style={styles.detailText}>
            {booking.address || "Address not provided"}
          </Text>
        </View>

        {booking.phone ? (
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={17} color={COLORS.secondary} />
            <Text style={styles.detailText}>{booking.phone}</Text>
          </View>
        ) : null}

        {booking.notes ? (
          <View style={styles.notesBox}>
            <Text style={styles.notesLabel}>Customer notes</Text>
            <Text style={styles.notesText}>{booking.notes}</Text>
          </View>
        ) : null}

        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.priceLabel}>Booking price</Text>
            <Text style={styles.priceValue}>{formatPrice(booking.price)}</Text>
          </View>

          <Pressable
            onPress={() => openTracking(booking)}
            style={styles.trackButton}
          >
            <Ionicons
              name="navigate-outline"
              size={17}
              color={COLORS.primary}
            />
            <Text style={styles.trackButtonText}>Details</Text>
          </Pressable>
        </View>

        {status === "Pending" ? (
          <View style={styles.actionRow}>
            <Pressable
              disabled={isUpdating}
              onPress={() => confirmDecline(booking)}
              style={[
                styles.declineButton,
                isUpdating && styles.disabledButton,
              ]}
            >
              <Text style={styles.declineText}>Decline</Text>
            </Pressable>

            <Pressable
              disabled={isUpdating}
              onPress={() => void updateBookingStatus(booking, "Accepted")}
              style={[styles.acceptButton, isUpdating && styles.disabledButton]}
            >
              {isUpdating ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color={COLORS.white}
                  />
                  <Text style={styles.acceptText}>Accept request</Text>
                </>
              )}
            </Pressable>
          </View>
        ) : null}

        {nextAction ? (
          <Pressable
            disabled={isUpdating}
            onPress={() =>
              void updateBookingStatus(booking, nextAction!.status)
            }
            style={[styles.progressButton, isUpdating && styles.disabledButton]}
          >
            {isUpdating ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.acceptText}>{nextAction.label}</Text>
                <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
              </>
            )}
          </Pressable>
        ) : null}

        {status === "Completed" ? (
          <View style={styles.completedMessage}>
            <Ionicons name="checkmark-circle" size={18} color={COLORS.green} />
            <Text style={styles.completedText}>
              Service completed successfully
            </Text>
          </View>
        ) : null}

        {status === "Declined" || status === "Cancelled" ? (
          <View style={styles.endedMessage}>
            <Text style={styles.endedText}>
              This booking is no longer active.
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading your bookings...</Text>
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
            onRefresh={refresh}
            tintColor={COLORS.primary}
          />
        }
      >
        {/* Provider header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>SERVIHUB PROFESSIONAL</Text>

            <Text style={styles.heading}>My bookings</Text>

            <Text style={styles.subtitle}>Hello, {providerName}</Text>

            <Text style={styles.businessSubtitle}>{businessName}</Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons
              name="briefcase-outline"
              size={25}
              color={COLORS.primary}
            />
          </View>
        </View>

        {/* Verification status */}
        {profile?.applicationStatus?.toLowerCase() === "pending" ? (
          <Pressable
            style={styles.verificationNotice}
            onPress={() => router.push("/provider-pending")}
          >
            <Ionicons
              name="shield-checkmark-outline"
              size={21}
              color={COLORS.orange}
            />

            <View style={styles.noticeTextArea}>
              <Text style={styles.noticeTitle}>Verification pending</Text>

              <Text style={styles.noticeSubtitle}>
                Your provider application is awaiting review.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={19}
              color={COLORS.secondary}
            />
          </Pressable>
        ) : null}

        {/* Welcome banner */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeTextArea}>
            <Text style={styles.welcomeTitle}>Your work, organized.</Text>

            <Text style={styles.welcomeSubtitle}>
              Manage requests and keep customers updated.
            </Text>
          </View>

          <View style={styles.welcomeIcon}>
            <Ionicons name="calendar" size={34} color={COLORS.white} />
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View
              style={[styles.statIcon, { backgroundColor: COLORS.orangeLight }]}
            >
              <Ionicons
                name="notifications-outline"
                size={21}
                color={COLORS.orange}
              />
            </View>

            <Text style={styles.statValue}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[
                styles.statIcon,
                { backgroundColor: COLORS.primaryLight },
              ]}
            >
              <Ionicons name="time-outline" size={21} color={COLORS.primary} />
            </View>

            <Text style={styles.statValue}>{activeCount}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>

          <View style={styles.statCard}>
            <View
              style={[styles.statIcon, { backgroundColor: COLORS.greenLight }]}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={21}
                color={COLORS.green}
              />
            </View>

            <Text style={styles.statValue}>{completedCount}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Earnings */}
        <View style={styles.earningsCard}>
          <View style={styles.earningsIcon}>
            <Ionicons name="wallet-outline" size={23} color={COLORS.green} />
          </View>

          <View style={styles.earningsInfo}>
            <Text style={styles.earningsLabel}>Completed booking value</Text>

            <Text style={styles.earningsValue}>
              ETB {totalCompletedValue.toFixed(2)}
            </Text>
          </View>

          <Text style={styles.demoLabel}>Local total</Text>
        </View>

        {/* Booking list header */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Service requests</Text>

            <Text style={styles.sectionSubtitle}>
              {providerBookings.length} total bookings
            </Text>
          </View>

          <Pressable
            onPress={refresh}
            style={styles.refreshButton}
            accessibilityRole="button"
            accessibilityLabel="Refresh bookings"
          >
            <Ionicons name="refresh-outline" size={21} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((item) => {
            const selected = filter === item;

            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[
                  styles.filterButton,
                  selected && styles.filterButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Bookings */}
        {visibleBookings.length > 0 ? (
          <View style={styles.bookingList}>
            {visibleBookings.map(renderBooking)}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="calendar-clear-outline"
                size={36}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.emptyTitle}>
              {providerBookings.length === 0
                ? "No bookings yet"
                : "No bookings in this category"}
            </Text>

            <Text style={styles.emptySubtitle}>
              {providerBookings.length === 0
                ? "New customer requests will appear here when they are saved in ServiHub."
                : `You don't have any ${filter.toLowerCase()} bookings right now.`}
            </Text>

            <Pressable onPress={refresh} style={styles.emptyRefreshButton}>
              <Text style={styles.emptyRefreshText}>Refresh bookings</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.footerNote}>ServiHub • Provider workspace</Text>
      </ScrollView>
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
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 14,
    color: COLORS.secondary,
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  headerText: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.6,
    color: COLORS.primary,
    marginBottom: 7,
  },
  heading: {
    fontSize: 29,
    fontWeight: "800",
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.secondary,
    marginTop: 5,
  },
  businessSubtitle: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "700",
    marginTop: 4,
  },
  headerIcon: {
    width: 49,
    height: 49,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  verificationNotice: {
    backgroundColor: COLORS.orangeLight,
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  noticeTextArea: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },
  noticeSubtitle: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.secondary,
    marginTop: 4,
  },
  welcomeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 23,
    padding: 20,
    minHeight: 142,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  welcomeTextArea: {
    flex: 1,
    paddingRight: 10,
  },
  welcomeTitle: {
    fontSize: 21,
    lineHeight: 27,
    fontWeight: "800",
    color: COLORS.white,
  },
  welcomeSubtitle: {
    color: "#E2E9FF",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  welcomeIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 19,
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: "800",
  },
  statLabel: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  earningsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 19,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 29,
  },
  earningsIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: COLORS.greenLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  earningsInfo: {
    flex: 1,
  },
  earningsLabel: {
    color: COLORS.secondary,
    fontSize: 12,
  },
  earningsValue: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 4,
  },
  demoLabel: {
    color: COLORS.secondary,
    fontSize: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 17,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.text,
  },
  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 5,
  },
  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  filterRow: {
    gap: 9,
    paddingBottom: 18,
  },
  filterButton: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.secondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  bookingList: {
    gap: 15,
  },
  bookingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 21,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  serviceIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  serviceInfo: {
    flex: 1,
    paddingRight: 5,
  },
  serviceName: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },
  bookingId: {
    color: COLORS.secondary,
    fontSize: 10,
    marginTop: 5,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    maxWidth: 112,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 12,
  },
  detailText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.secondary,
  },
  notesBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    marginTop: 2,
    marginBottom: 13,
  },
  notesLabel: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 5,
  },
  notesText: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 14,
    marginTop: 2,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  priceLabel: {
    color: COLORS.secondary,
    fontSize: 11,
  },
  priceValue: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 4,
  },
  trackButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
  },
  trackButtonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  declineButton: {
    flex: 0.8,
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#F0C9C9",
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  declineText: {
    color: COLORS.red,
    fontWeight: "700",
    fontSize: 13,
  },
  acceptButton: {
    flex: 1.3,
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  acceptText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },
  progressButton: {
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
  },
  disabledButton: {
    opacity: 0.6,
  },
  completedMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.greenLight,
    borderRadius: 12,
    padding: 12,
    marginTop: 15,
  },
  completedText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "700",
  },
  endedMessage: {
    backgroundColor: COLORS.redLight,
    borderRadius: 12,
    padding: 12,
    marginTop: 15,
  },
  endedText: {
    color: COLORS.red,
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 28,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 3,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
  },
  emptySubtitle: {
    color: COLORS.secondary,
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 9,
  },
  emptyRefreshButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginTop: 19,
  },
  emptyRefreshText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },
  footerNote: {
    color: COLORS.secondary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 28,
  },
});
