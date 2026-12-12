import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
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

const COLORS = {
  primary: "#2563EB",
  primaryDark: "#1D4ED8",
  lightBlue: "#EFF6FF",
  background: "#F8FAFC",
  text: "#0F172A",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",
  success: "#16A34A",
  successLight: "#F0FDF4",
  warning: "#D97706",
  warningLight: "#FFFBEB",
};

const PROFILE_KEY = "servihub_provider_profile";

type ProviderProfile = {
  providerId?: string;
  fullName?: string;
  businessName?: string;
  phone?: string;
  location?: string;
  category?: string;
  experience?: string;
  description?: string;
  verificationStatus?: string;
  applicationStatus?: string;
  identityVerified?: boolean;
  businessVerified?: boolean;
  updatedAt?: string;
};

export default function ProviderPending() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, []),
  );

  const loadProfile = async () => {
    try {
      setRefreshing(true);

      const stored = await AsyncStorage.getItem(PROFILE_KEY);

      if (!stored) {
        setProfile(null);
        return;
      }

      const parsed: ProviderProfile = JSON.parse(stored);
      setProfile(parsed);
    } catch (error) {
      console.error("Failed to load provider profile:", error);

      Alert.alert("Unable to load profile", "Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const openDashboard = () => {
    if (!profile?.providerId) {
      Alert.alert(
        "Provider profile not found",
        "Please register your provider profile first.",
        [
          {
            text: "Register",
            onPress: () => router.replace("/provider-register"),
          },
        ],
      );
      return;
    }

    router.push({
      pathname: "/provider-dashboard",
      params: {
        providerId: profile.providerId,
        providerName: profile.businessName || profile.fullName || "Provider",
      },
    });
  };

  const restartRegistration = () => {
    Alert.alert(
      "Start registration again?",
      "You will return to the provider registration screen. Your saved profile will remain on this device.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          onPress: () => router.replace("/provider-register"),
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading application...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="person-outline" size={36} color={COLORS.primary} />
          </View>

          <Text style={styles.emptyTitle}>No provider profile found</Text>

          <Text style={styles.emptyDescription}>
            Register as a provider first. Your application details will appear
            here after they have been saved.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.replace("/provider-register")}
          >
            <Text style={styles.primaryButtonText}>
              Start provider registration
            </Text>
            <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const applicationStatus = (
    profile.applicationStatus || "pending"
  ).toLowerCase();

  const isApproved = applicationStatus === "approved";
  const isRejected = applicationStatus === "rejected";

  const statusTitle = isApproved
    ? "Application approved"
    : isRejected
      ? "Application needs attention"
      : "Application under review";

  const statusDescription = isApproved
    ? "Your application is marked as approved. You can continue to your provider dashboard."
    : isRejected
      ? "Your application needs attention. Review your details or contact the ServiHub team for the next steps."
      : "Your provider application has been saved. Your account is awaiting review.";

  const statusColor = isApproved
    ? COLORS.success
    : isRejected
      ? COLORS.warning
      : COLORS.primary;

  const statusBackground = isApproved
    ? COLORS.successLight
    : isRejected
      ? COLORS.warningLight
      : COLORS.lightBlue;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Application Status</Text>
            <Text style={styles.headerSubtitle}>ServiHub Provider</Text>
          </View>

          <Pressable
            style={styles.refreshButton}
            onPress={loadProfile}
            disabled={refreshing}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={21}
                color={COLORS.primary}
              />
            )}
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Status illustration */}
          <View
            style={[
              styles.statusIllustration,
              { backgroundColor: statusBackground },
            ]}
          >
            <View style={[styles.statusCircle, { borderColor: statusColor }]}>
              <Ionicons
                name={
                  isApproved
                    ? "checkmark-done"
                    : isRejected
                      ? "alert-circle-outline"
                      : "time-outline"
                }
                size={52}
                color={statusColor}
              />
            </View>

            <View style={styles.sparkleOne}>
              <Ionicons name="sparkles" size={18} color={statusColor} />
            </View>

            <View style={styles.sparkleTwo}>
              <Ionicons name="ellipse" size={10} color={statusColor} />
            </View>
          </View>

          <View style={styles.statusHeading}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: statusBackground },
              ]}
            >
              <View
                style={[styles.statusDot, { backgroundColor: statusColor }]}
              />

              <Text style={[styles.statusBadgeText, { color: statusColor }]}>
                {applicationStatus.toUpperCase()}
              </Text>
            </View>

            <Text style={styles.title}>{statusTitle}</Text>

            <Text style={styles.description}>{statusDescription}</Text>
          </View>

          {/* Provider information */}
          <View style={styles.profileCard}>
            <View style={styles.profileTop}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={27} color={COLORS.primary} />
              </View>

              <View style={styles.profileInfo}>
                <Text style={styles.providerName}>
                  {profile.fullName || "Provider"}
                </Text>

                <Text style={styles.businessName}>
                  {profile.businessName || profile.fullName || "Business"}
                </Text>
              </View>
            </View>

            <View style={styles.cardDivider} />

            <InfoRow
              icon="briefcase-outline"
              label="Service category"
              value={profile.category || "Not provided"}
            />

            <InfoRow
              icon="location-outline"
              label="Location"
              value={profile.location || "Not provided"}
            />

            <InfoRow
              icon="call-outline"
              label="Phone number"
              value={profile.phone || "Not provided"}
            />

            <InfoRow
              icon="time-outline"
              label="Experience"
              value={profile.experience || "Not provided"}
            />
          </View>

          {/* Application timeline */}
          <View style={styles.timelineCard}>
            <Text style={styles.timelineTitle}>Application progress</Text>

            <TimelineItem
              icon="checkmark-circle"
              title="Registration completed"
              description="Your provider profile has been saved."
              completed
              last={false}
            />

            <TimelineItem
              icon={
                profile.verificationStatus === "submitted"
                  ? "checkmark-circle"
                  : "shield-checkmark-outline"
              }
              title="Verification submitted"
              description={
                profile.verificationStatus === "submitted"
                  ? "Your demo verification steps have been submitted."
                  : "Complete the verification steps to submit your application."
              }
              completed={profile.verificationStatus === "submitted"}
              last={false}
            />

            <TimelineItem
              icon={
                isApproved
                  ? "checkmark-circle"
                  : isRejected
                    ? "alert-circle-outline"
                    : "time-outline"
              }
              title={
                isApproved
                  ? "Application approved"
                  : isRejected
                    ? "Review required"
                    : "Awaiting review"
              }
              description={
                isApproved
                  ? "Your profile is marked as approved."
                  : isRejected
                    ? "Your application is marked as requiring attention."
                    : "Your application is awaiting an authorized review."
              }
              completed={isApproved}
              last
            />
          </View>

          {/* Notice */}
          <View style={styles.notice}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={COLORS.primary}
            />

            <Text style={styles.noticeText}>
              This demo stores application status locally. It does not send your
              application to a server or provide real administrator approval.
            </Text>
          </View>
        </ScrollView>

        {/* Bottom buttons */}
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
            onPress={openDashboard}
          >
            <Text style={styles.primaryButtonText}>
              {isApproved ? "Open Provider Dashboard" : "Preview Dashboard"}
            </Text>

            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </Pressable>

          {!isApproved && (
            <Pressable
              style={styles.secondaryButton}
              onPress={restartRegistration}
            >
              <Text style={styles.secondaryButtonText}>
                Edit registration details
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color={COLORS.secondary} />
      </View>

      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function TimelineItem({
  icon,
  title,
  description,
  completed,
  last,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  completed: boolean;
  last: boolean;
}) {
  return (
    <View style={styles.timelineItem}>
      <View style={styles.timelineMarkerColumn}>
        <View
          style={[
            styles.timelineMarker,
            completed && styles.timelineMarkerCompleted,
          ]}
        >
          <Ionicons
            name={icon}
            size={20}
            color={completed ? COLORS.success : COLORS.muted}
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
            styles.timelineItemTitle,
            completed && styles.timelineItemTitleCompleted,
          ]}
        >
          {title}
        </Text>

        <Text style={styles.timelineItemDescription}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 12,
  },

  emptyContainer: {
    flex: 1,
    padding: 28,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 25,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },

  header: {
    minHeight: 72,
    paddingHorizontal: 18,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  headerCenter: {
    flex: 1,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 25,
  },

  statusIllustration: {
    height: 190,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginTop: 5,
  },

  statusCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  sparkleOne: {
    position: "absolute",
    top: 38,
    right: "27%",
  },

  sparkleTwo: {
    position: "absolute",
    bottom: 42,
    left: "27%",
  },

  statusHeading: {
    alignItems: "center",
    marginTop: 23,
    marginBottom: 23,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginBottom: 12,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 7,
  },

  statusBadgeText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  title: {
    fontSize: 23,
    lineHeight: 30,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },

  description: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 330,
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 17,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 12,
  },

  providerName: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.text,
  },

  businessName: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 4,
  },

  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 43,
  },

  infoIcon: {
    width: 30,
    alignItems: "flex-start",
  },

  infoLabel: {
    flex: 1,
    fontSize: 11,
    color: COLORS.secondary,
  },

  infoValue: {
    maxWidth: "55%",
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "right",
  },

  timelineCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },

  timelineTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: COLORS.text,
    marginBottom: 19,
  },

  timelineItem: {
    flexDirection: "row",
    minHeight: 83,
  },

  timelineMarkerColumn: {
    width: 34,
    alignItems: "center",
  },

  timelineMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  timelineMarkerCompleted: {
    backgroundColor: COLORS.successLight,
  },

  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 32,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },

  timelineLineCompleted: {
    backgroundColor: "#86EFAC",
  },

  timelineContent: {
    flex: 1,
    paddingLeft: 10,
    paddingBottom: 17,
  },

  timelineItemTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    marginTop: 5,
  },

  timelineItemTitleCompleted: {
    color: COLORS.text,
  },

  timelineItemDescription: {
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.secondary,
    marginTop: 5,
  },

  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 15,
    padding: 13,
  },

  noticeText: {
    flex: 1,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.primaryDark,
  },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 9,
  },

  primaryButton: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    paddingHorizontal: 14,
  },

  primaryButtonText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#FFFFFF",
  },

  secondaryButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  pressed: {
    opacity: 0.8,
  },
});
