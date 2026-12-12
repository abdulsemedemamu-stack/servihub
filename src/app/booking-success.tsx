import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const COLORS = {
  primary: "#2563EB",
  background: "#F8FAFC",
  white: "#FFFFFF",
  text: "#0F172A",
  secondary: "#64748B",
  border: "#E2E8F0",
  success: "#16A34A",
};

export default function BookingSuccessScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.iconOuter}>
          <View style={styles.iconInner}>
            <Ionicons name="checkmark" size={48} color={COLORS.white} />
          </View>
        </View>

        <Text style={styles.title}>Booking Confirmed!</Text>

        <Text style={styles.description}>
          Your service has been successfully booked with Samuel Tech.
        </Text>

        <View style={styles.bookingCard}>
          <View style={styles.row}>
            <View style={styles.smallIcon}>
              <Ionicons
                name="construct-outline"
                size={19}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.rowContent}>
              <Text style={styles.label}>Service</Text>
              <Text style={styles.value}>Computer Repair</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.smallIcon}>
              <Ionicons
                name="calendar-outline"
                size={19}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.rowContent}>
              <Text style={styles.label}>Date & Time</Text>
              <Text style={styles.value}>Tuesday, Sep 29 • 10:30 AM</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.smallIcon}>
              <Ionicons
                name="person-outline"
                size={19}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.rowContent}>
              <Text style={styles.label}>Professional</Text>
              <Text style={styles.value}>Samuel Tech</Text>
            </View>
          </View>
        </View>

        <View style={styles.notice}>
          <Ionicons
            name="notifications-outline"
            size={20}
            color={COLORS.success}
          />

          <Text style={styles.noticeText}>
            We'll notify you when the professional confirms your booking.
          </Text>
        </View>

        <View style={styles.buttons}>
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/bookings")}
          >
            <Text style={styles.primaryButtonText}>View My Bookings</Text>

            <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.replace("/home")}
          >
            <Text style={styles.secondaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 22,
    paddingTop: 70,
  },

  iconOuter: {
    width: 105,
    height: 105,
    borderRadius: 53,
    backgroundColor: "#DBEAFE",
    alignItems: "center",
    justifyContent: "center",
  },

  iconInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    marginTop: 27,
    fontSize: 27,
    fontWeight: "900",
    color: COLORS.text,
  },

  description: {
    marginTop: 10,
    maxWidth: 310,
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.secondary,
  },

  bookingCard: {
    width: "100%",
    marginTop: 32,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  smallIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  rowContent: {
    flex: 1,
  },

  label: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  value: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.text,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  notice: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderRadius: 16,
    padding: 13,
    marginTop: 16,
  },

  noticeText: {
    flex: 1,
    marginLeft: 9,
    fontSize: 10,
    lineHeight: 16,
    color: "#166534",
  },

  buttons: {
    width: "100%",
    marginTop: "auto",
    marginBottom: 25,
  },

  primaryButton: {
    height: 55,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  primaryButtonText: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.white,
  },

  secondaryButton: {
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
});
