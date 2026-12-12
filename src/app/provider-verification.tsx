import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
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

export default function ProviderVerification() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [identityDone, setIdentityDone] = useState(false);
  const [businessDone, setBusinessDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadProviderProfile();
  }, []);

  const loadProviderProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem(PROFILE_KEY);

      if (!stored) {
        Alert.alert(
          "Provider profile not found",
          "Please complete provider registration first.",
          [
            {
              text: "Go to registration",
              onPress: () => router.replace("/provider-register"),
            },
          ],
        );
        return;
      }

      const savedProfile: ProviderProfile = JSON.parse(stored);

      setProfile(savedProfile);
      setIdentityDone(savedProfile.identityVerified === true);
      setBusinessDone(savedProfile.businessVerified === true);
    } catch (error) {
      console.error("Unable to load provider profile:", error);

      Alert.alert(
        "Something went wrong",
        "Unable to load your provider information. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleIdentity = () => {
    setIdentityDone((previous) => !previous);
  };

  const toggleBusiness = () => {
    setBusinessDone((previous) => !previous);
  };

  const submitVerification = async () => {
    if (submitting) return;

    if (!profile?.providerId) {
      Alert.alert(
        "Profile missing",
        "Your provider profile is missing an ID. Please register again.",
      );
      return;
    }

    if (!identityDone || !businessDone) {
      Alert.alert(
        "Verification incomplete",
        "Complete both demo verification steps before continuing.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const latestStored = await AsyncStorage.getItem(PROFILE_KEY);
      const latestProfile: ProviderProfile = latestStored
        ? JSON.parse(latestStored)
        : profile;

      const updatedProfile: ProviderProfile = {
        ...latestProfile,
        providerId: profile.providerId,
        identityVerified: true,
        businessVerified: true,
        verificationStatus: "submitted",
        applicationStatus: "pending",
        updatedAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(updatedProfile));

      router.replace("/provider-pending");
    } catch (error) {
      console.error("Unable to save verification:", error);

      Alert.alert(
        "Could not continue",
        "Your verification progress could not be saved. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            disabled={submitting}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Provider Verification</Text>
            <Text style={styles.headerSubtitle}>
              Secure your ServiHub account
            </Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Introduction */}
          <View style={styles.intro}>
            <View style={styles.heroIcon}>
              <Ionicons
                name="shield-checkmark"
                size={36}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.title}>Verify your provider profile</Text>

            <Text style={styles.description}>
              Verification helps customers feel confident when choosing a
              service provider.
            </Text>
          </View>

          {/* Provider summary */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={25} color={COLORS.primary} />
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.providerName}>
                {profile?.fullName || "Provider"}
              </Text>

              <Text style={styles.businessName}>
                {profile?.businessName || profile?.fullName || "Business"}
              </Text>

              <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>
                  {profile?.category || "Service provider"}
                </Text>
              </View>
            </View>

            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color={COLORS.primary}
            />
          </View>

          {/* Status note */}
          <View style={styles.infoBanner}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={COLORS.primary}
            />

            <Text style={styles.infoBannerText}>
              This is a demonstration verification flow. These buttons record
              local progress only; they do not verify real identity documents.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Verification checklist</Text>

          {/* Identity verification */}
          <VerificationCard
            icon="person-circle-outline"
            title="Identity verification"
            subtitle="Confirm that your identity information is ready."
            description="In a production app, this step would securely collect and validate an accepted identity document."
            completed={identityDone}
            onPress={toggleIdentity}
            buttonText={
              identityDone ? "Mark as incomplete" : "Complete demo step"
            }
          />

          {/* Business verification */}
          <VerificationCard
            icon="business-outline"
            title="Business verification"
            subtitle="Review your professional service information."
            description="In a production app, this step could verify business documents and service information."
            completed={businessDone}
            onPress={toggleBusiness}
            buttonText={
              businessDone ? "Mark as incomplete" : "Complete demo step"
            }
          />

          {/* Review notice */}
          <View style={styles.reviewNotice}>
            <View style={styles.reviewNoticeIcon}>
              <Ionicons name="time-outline" size={22} color={COLORS.warning} />
            </View>

            <View style={styles.reviewNoticeContent}>
              <Text style={styles.reviewNoticeTitle}>
                Application review comes next
              </Text>

              <Text style={styles.reviewNoticeText}>
                After submitting these demo steps, your application will be
                marked as pending. Real approval requires a trusted review
                process.
              </Text>
            </View>
          </View>

          {/* Progress */}
          <View style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Your progress</Text>

              <Text style={styles.progressCount}>
                {(identityDone ? 1 : 0) + (businessDone ? 1 : 0)} of 2
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      ((identityDone ? 1 : 0) + (businessDone ? 1 : 0)) * 50
                    }%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.progressDescription}>
              {identityDone && businessDone
                ? "Both demo steps are complete. You can submit your application."
                : "Complete both demo steps to continue."}
            </Text>
          </View>
        </ScrollView>

        {/* Bottom action */}
        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.submitButton,
              pressed && styles.pressed,
              (!identityDone || !businessDone || submitting) &&
                styles.buttonDisabled,
            ]}
            onPress={submitVerification}
            disabled={!identityDone || !businessDone || submitting}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.submitButtonText}>Submit for Review</Text>
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
              </>
            )}
          </Pressable>

          <Text style={styles.footerText}>
            Your progress is saved on this device.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

function VerificationCard({
  icon,
  title,
  subtitle,
  description,
  completed,
  onPress,
  buttonText,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  description: string;
  completed: boolean;
  onPress: () => void;
  buttonText: string;
}) {
  return (
    <View
      style={[
        styles.verificationCard,
        completed && styles.verificationCardCompleted,
      ]}
    >
      <View style={styles.verificationTop}>
        <View
          style={[
            styles.verificationIcon,
            completed && styles.verificationIconCompleted,
          ]}
        >
          <Ionicons
            name={icon}
            size={25}
            color={completed ? COLORS.success : COLORS.primary}
          />
        </View>

        <View style={styles.verificationHeading}>
          <Text style={styles.verificationTitle}>{title}</Text>
          <Text style={styles.verificationSubtitle}>{subtitle}</Text>
        </View>

        <Ionicons
          name={completed ? "checkmark-circle" : "ellipse-outline"}
          size={24}
          color={completed ? COLORS.success : COLORS.muted}
        />
      </View>

      <Text style={styles.verificationDescription}>{description}</Text>

      <Pressable
        style={({ pressed }) => [
          styles.verificationButton,
          completed && styles.verificationButtonCompleted,
          pressed && styles.pressed,
        ]}
        onPress={onPress}
      >
        <Text
          style={[
            styles.verificationButtonText,
            completed && styles.verificationButtonTextCompleted,
          ]}
        >
          {buttonText}
        </Text>
      </Pressable>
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
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 12,
  },

  header: {
    minHeight: 72,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 18,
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
    paddingHorizontal: 8,
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  headerSpacer: {
    width: 42,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 28,
  },

  intro: {
    alignItems: "center",
    marginTop: 12,
    marginBottom: 23,
  },

  heroIcon: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  title: {
    fontSize: 23,
    lineHeight: 30,
    fontWeight: "900",
    color: COLORS.text,
    textAlign: "center",
  },

  description: {
    maxWidth: 340,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
  },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },

  avatar: {
    width: 54,
    height: 54,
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
    marginTop: 3,
  },

  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.lightBlue,
    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 7,
  },

  categoryBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: "800",
  },

  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 13,
    borderRadius: 14,
    backgroundColor: COLORS.lightBlue,
    marginBottom: 23,
  },

  infoBannerText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.primaryDark,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.text,
    marginBottom: 13,
  },

  verificationCard: {
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 19,
    marginBottom: 13,
  },

  verificationCardCompleted: {
    borderColor: "#86EFAC",
    backgroundColor: "#FFFFFF",
  },

  verificationTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  verificationIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
  },

  verificationIconCompleted: {
    backgroundColor: COLORS.successLight,
  },

  verificationHeading: {
    flex: 1,
    marginHorizontal: 11,
  },

  verificationTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.text,
  },

  verificationSubtitle: {
    fontSize: 10,
    lineHeight: 15,
    color: COLORS.secondary,
    marginTop: 4,
  },

  verificationDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.secondary,
    marginTop: 13,
    marginBottom: 14,
  },

  verificationButton: {
    minHeight: 43,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },

  verificationButtonCompleted: {
    borderColor: "#BBF7D0",
    backgroundColor: COLORS.successLight,
  },

  verificationButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },

  verificationButtonTextCompleted: {
    color: COLORS.success,
  },

  reviewNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.warningLight,
    borderRadius: 16,
    padding: 14,
    marginTop: 3,
    marginBottom: 17,
  },

  reviewNoticeIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },

  reviewNoticeContent: {
    flex: 1,
    marginLeft: 11,
  },

  reviewNoticeTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#92400E",
  },

  reviewNoticeText: {
    fontSize: 10,
    lineHeight: 16,
    color: "#92400E",
    marginTop: 5,
  },

  progressCard: {
    padding: 15,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },

  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  progressTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.text,
  },

  progressCount: {
    fontSize: 12,
    fontWeight: "900",
    color: COLORS.primary,
  },

  progressTrack: {
    height: 7,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
    marginTop: 12,
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
    backgroundColor: COLORS.primary,
  },

  progressDescription: {
    fontSize: 10,
    lineHeight: 15,
    color: COLORS.secondary,
    marginTop: 9,
  },

  footer: {
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
  },

  submitButton: {
    minHeight: 55,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
  },

  buttonDisabled: {
    opacity: 0.45,
  },

  footerText: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 9,
  },

  pressed: {
    opacity: 0.8,
  },
});
