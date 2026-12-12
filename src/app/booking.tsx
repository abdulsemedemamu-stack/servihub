import React, { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, getAuthToken } from "../lib/api";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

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
};

const SERVICE_OPTIONS = [
  { name: "Computer Repair", icon: "laptop-outline" },
  { name: "Phone Repair", icon: "phone-portrait-outline" },
  { name: "Electrical Repair", icon: "flash-outline" },
  { name: "Plumbing", icon: "water-outline" },
  { name: "Home Cleaning", icon: "sparkles-outline" },
  { name: "Other Service", icon: "construct-outline" },
] as const;

const TIME_OPTIONS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
];

type CreatedBooking = {
  id: string;
  status: string;
  created_at?: string;
  scheduled_at?: string;
};

type CreateBookingResponse = {
  booking: CreatedBooking;
};

export default function BookingScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    providerId?: string;
    providerName?: string;
    categoryId?: string;
    service?: string;
    priceEtb?: string;
  }>();

  const providerId =
    typeof params.providerId === "string" ? params.providerId : "";

  const categoryId =
    typeof params.categoryId === "string" ? params.categoryId : "";

  const providerName =
    typeof params.providerName === "string" &&
    params.providerName.trim().length > 0
      ? params.providerName.trim()
      : "Service Provider";

  const service =
    typeof params.service === "string" && params.service.trim()
      ? params.service.trim()
      : "Service";

  const priceFromProfile =
    typeof params.priceEtb === "string" ? Number(params.priceEtb) : NaN;

  const price =
    Number.isFinite(priceFromProfile) && priceFromProfile > 0
      ? priceFromProfile
      : 0;

  const selectedService = SERVICE_OPTIONS.find(
    (item) => item.name.toLowerCase() === service.toLowerCase(),
  );

  const serviceIcon = selectedService?.icon ?? "construct-outline";

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const formatDate = (value: string) => {
    const cleaned = value.trim();
    const match = cleaned.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const parsed = new Date(year, month - 1, day);

    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (parsed < today) return null;

    return cleaned;
  };

  const convertToScheduledAt = (bookingDate: string, bookingTime: string) => {
    const [timePart, meridiem] = bookingTime.split(" ");
    const [hoursString, minutesString] = timePart.split(":");

    let hours = Number(hoursString);
    const minutes = Number(minutesString);

    if (meridiem === "PM" && hours !== 12) {
      hours += 12;
    }

    if (meridiem === "AM" && hours === 12) {
      hours = 0;
    }

    const [year, month, day] = bookingDate.split("-").map(Number);

    const scheduledDate = new Date(year, month - 1, day, hours, minutes, 0, 0);

    return scheduledDate.toISOString();
  };

  const handleBooking = async () => {
    if (submitting) return;

    if (!providerId || !categoryId || price <= 0) {
      Alert.alert(
        "Provider Information Missing",
        "The provider, service category, or price is missing. Please return to the provider profile and select the booking option again.",
      );
      return;
    }

    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !date.trim() ||
      !time
    ) {
      Alert.alert(
        "Missing Information",
        "Please complete your name, phone number, address, date, and time.",
      );
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone.trim())) {
      Alert.alert("Invalid Phone Number", "Please enter a valid phone number.");
      return;
    }

    const validDate = formatDate(date);

    if (!validDate) {
      Alert.alert(
        "Invalid Date",
        "Enter a valid date in YYYY-MM-DD format. Choose today or a future date.",
      );
      return;
    }

    let scheduledAt: string;

    try {
      scheduledAt = convertToScheduledAt(validDate, time);
    } catch {
      Alert.alert("Invalid Time", "Please select a valid booking time.");
      return;
    }

    setSubmitting(true);

    try {
      // Get the authentication token saved during customer login.
      const token = await getAuthToken();

      if (!token) {
        Alert.alert(
          "Login Required",
          "Please log in to your customer account before making a booking.",
        );
        return;
      }

      // Create the booking in PostgreSQL through the backend API.
      const response = await apiRequest<CreateBookingResponse>(
        "/bookings",
        {
          method: "POST",
          body: JSON.stringify({
            providerId,
            categoryId,
            serviceTitle: service,
            scheduledAt,
            address: address.trim(),
            phone: phone.trim(),
            notes: notes.trim() || undefined,
            priceEtb: price,
          }),
        },
        token,
      );

      if (!response.booking?.id) {
        throw new Error("The server did not return a valid booking ID.");
      }

      // Use the real database booking ID.
      const booking = {
        id: response.booking.id,
        providerId,
        providerName,
        categoryId,
        service,
        price,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        date: validDate,
        time,
        scheduledAt,
        notes: notes.trim(),
        status: "Pending",
        createdAt: response.booking.created_at || new Date().toISOString(),
      };

      // Keep a local copy for compatibility with existing app screens.
      const storedBookings = await AsyncStorage.getItem("servihub_bookings");

      const bookings = storedBookings ? JSON.parse(storedBookings) : [];

      if (!Array.isArray(bookings)) {
        throw new Error("Saved booking data is invalid.");
      }

      bookings.unshift(booking);

      await AsyncStorage.setItem("servihub_bookings", JSON.stringify(bookings));

      // Open tracking with the actual database booking ID.
      router.push({
        pathname: "/booking-tracking",
        params: {
          bookingId: booking.id,
          providerId: booking.providerId,
          providerName: booking.providerName,
          categoryId: booking.categoryId,
          service: booking.service,
          price: String(booking.price),
          customerName: booking.customerName,
          phone: booking.phone,
          address: booking.address,
          date: booking.date,
          time: booking.time,
          notes: booking.notes,
          status: booking.status,
        },
      });
    } catch (error) {
      console.error("Failed to create booking:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while creating your booking.";

      Alert.alert("Booking Failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </Pressable>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Book a Service</Text>
          <Text style={styles.headerSubtitle}>
            Schedule your service in a few steps
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.providerCard}>
          <View style={styles.providerIcon}>
            <Ionicons name="person-outline" size={28} color={C.blue} />
          </View>

          <View style={styles.providerInfo}>
            <Text style={styles.label}>YOUR SERVICE PROVIDER</Text>
            <Text style={styles.providerName}>{providerName}</Text>

            <View style={styles.verifiedRow}>
              <Ionicons name="shield-checkmark" size={15} color={C.green} />
              <Text style={styles.verifiedText}>ServiHub service booking</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Selected service</Text>
          <Text style={styles.helper}>
            This service is provided by your selected provider.
          </Text>

          <View style={[styles.serviceCard, styles.serviceCardActive]}>
            <Ionicons name={serviceIcon} size={26} color={C.blue} />

            <View style={styles.serviceInfo}>
              <Text style={[styles.serviceName, styles.activeText]}>
                {service}
              </Text>
              <Text style={styles.servicePrice}>
                ETB {price.toLocaleString()}
              </Text>
            </View>

            <Ionicons name="checkmark-circle" size={20} color={C.blue} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Choose date and time</Text>

          <Text style={styles.inputLabel}>Booking date *</Text>

          <View style={styles.inputWrapper}>
            <Ionicons name="calendar-outline" size={20} color={C.sub} />

            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
              accessibilityLabel="Booking date"
            />
          </View>

          <Text style={styles.helper}>
            Example: 2026-12-25. Choose today or a future date.
          </Text>

          <Text style={[styles.inputLabel, styles.timeLabel]}>
            Available time *
          </Text>

          <View style={styles.timeGrid}>
            {TIME_OPTIONS.map((item) => {
              const active = time === item;

              return (
                <Pressable
                  key={item}
                  onPress={() => setTime(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.timeButton, active && styles.timeButtonActive]}
                >
                  <Text style={[styles.timeText, active && styles.activeText]}>
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Your contact details</Text>

          <Text style={styles.inputLabel}>Full name *</Text>

          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={20} color={C.sub} />

            <TextInput
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="Enter your full name"
              placeholderTextColor="#94A3B8"
              style={styles.input}
              autoCapitalize="words"
              returnKeyType="next"
              accessibilityLabel="Full name"
            />
          </View>

          <Text style={styles.inputLabel}>Phone number *</Text>

          <View style={styles.inputWrapper}>
            <Ionicons name="call-outline" size={20} color={C.sub} />

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your phone number"
              placeholderTextColor="#94A3B8"
              style={styles.input}
              keyboardType="phone-pad"
              returnKeyType="next"
              accessibilityLabel="Phone number"
            />
          </View>

          <Text style={styles.inputLabel}>Service address *</Text>

          <View style={styles.inputWrapper}>
            <Ionicons name="location-outline" size={20} color={C.sub} />

            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Where should we provide the service?"
              placeholderTextColor="#94A3B8"
              style={styles.input}
              returnKeyType="next"
              accessibilityLabel="Service address"
            />
          </View>

          <Text style={styles.inputLabel}>Additional notes (optional)</Text>

          <View style={[styles.inputWrapper, styles.notesWrapper]}>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Describe the problem or special instructions"
              placeholderTextColor="#94A3B8"
              style={[styles.input, styles.notesInput]}
              multiline
              textAlignVertical="top"
              accessibilityLabel="Additional notes"
            />
          </View>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Booking summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Service</Text>
            <Text style={styles.summaryValue}>{service}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Provider</Text>
            <Text style={styles.summaryValue}>{providerName}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Date</Text>
            <Text style={styles.summaryValue}>{date || "Not selected"}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Time</Text>
            <Text style={styles.summaryValue}>{time || "Not selected"}</Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Estimated price</Text>
            <Text style={styles.totalPrice}>ETB {price.toLocaleString()}</Text>
          </View>

          <Text style={styles.priceNote}>
            Final pricing should be confirmed with your provider.
          </Text>
        </View>

        <Pressable
          onPress={handleBooking}
          disabled={submitting}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.bookButton,
            pressed && styles.bookButtonPressed,
            submitting && styles.bookButtonDisabled,
          ]}
        >
          <Ionicons name="calendar" size={20} color={C.white} />

          <Text style={styles.bookButtonText}>
            {submitting ? "Creating Booking..." : "Confirm Booking"}
          </Text>

          {!submitting && (
            <Ionicons name="arrow-forward" size={20} color={C.white} />
          )}
        </Pressable>

        <View style={styles.securityNote}>
          <Ionicons name="shield-checkmark-outline" size={18} color={C.green} />
          <Text style={styles.securityText}>
            Your booking will be saved to your ServiHub account.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 18,
    gap: 14,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: C.text,
  },
  headerSubtitle: {
    color: C.sub,
    fontSize: 12,
    marginTop: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  providerCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 26,
  },
  providerIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  providerInfo: {
    flex: 1,
  },
  label: {
    color: C.sub,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  providerName: {
    color: C.text,
    fontSize: 17,
    fontWeight: "800",
    marginTop: 5,
  },
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  verifiedText: {
    color: C.green,
    fontSize: 11,
    fontWeight: "600",
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: C.text,
    marginBottom: 8,
  },
  helper: {
    color: C.sub,
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 14,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 90,
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 16,
    padding: 16,
  },
  serviceCardActive: {
    backgroundColor: C.pale,
    borderColor: C.blue,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 13,
    fontWeight: "700",
    color: C.text,
  },
  servicePrice: {
    color: C.sub,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 6,
  },
  activeText: {
    color: C.blue,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: C.text,
    marginBottom: 8,
    marginTop: 15,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
    borderRadius: 14,
  },
  input: {
    flex: 1,
    color: C.text,
    fontSize: 14,
    paddingVertical: 14,
  },
  timeLabel: {
    marginTop: 24,
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  timeButton: {
    width: "23%",
    flexGrow: 1,
    minWidth: 75,
    paddingVertical: 13,
    paddingHorizontal: 7,
    borderRadius: 12,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
  },
  timeButtonActive: {
    backgroundColor: C.pale,
    borderColor: C.blue,
  },
  timeText: {
    fontSize: 11,
    color: C.text,
    fontWeight: "700",
  },
  notesWrapper: {
    minHeight: 100,
    alignItems: "flex-start",
  },
  notesInput: {
    minHeight: 90,
  },
  summaryCard: {
    padding: 18,
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 13,
  },
  summaryLabel: {
    color: C.sub,
    fontSize: 12,
    flex: 1,
  },
  summaryValue: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
    flex: 1.5,
    textAlign: "right",
  },
  summaryDivider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 5,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: C.text,
  },
  totalPrice: {
    color: C.blue,
    fontSize: 21,
    fontWeight: "900",
  },
  priceNote: {
    color: C.sub,
    fontSize: 11,
    marginTop: 9,
    lineHeight: 17,
  },
  bookButton: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: C.blue,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
  },
  bookButtonPressed: {
    opacity: 0.85,
  },
  bookButtonDisabled: {
    opacity: 0.6,
  },
  bookButtonText: {
    color: C.white,
    fontSize: 15,
    fontWeight: "800",
  },
  securityNote: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 17,
    marginBottom: 10,
  },
  securityText: {
    color: C.sub,
    fontSize: 11,
    flexShrink: 1,
  },
});
