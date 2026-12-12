import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiRequest, getAuthToken } from "../lib/api";

const COLORS = {
  primary: "#2563EB",
  dark: "#0F172A",
  secondary: "#64748B",
  background: "#F8FAFC",
  border: "#E2E8F0",
  lightBlue: "#EFF6FF",
  white: "#FFFFFF",
};

const STORAGE_KEY = "servihub_provider_profile";

type Category = {
  id: string;
  name: string;
  description: string;
  starting_price_etb: string;
};

type ProviderProfile = {
  providerId: string;
  fullName: string;
  businessName: string;
  phone: string;
  location: string;
  category: string;
  categoryId: string;
  experience: string;
  description: string;
  verificationStatus: string;
  applicationStatus: string;
  updatedAt: string;
};

type ProviderApplicationResponse = {
  provider: {
    id: string;
    business_name: string;
    approval_status: string;
    category_id: string;
  };
};

const CATEGORIES: Category[] = [
  {
    id: "a32f53ca-0bef-46b8-ae88-aa2f57634ef4",
    name: "Computer Repair",
    description: "Computer troubleshooting and repair",
    starting_price_etb: "500.00",
  },
  {
    id: "a2b8417f-7f13-4302-b44b-071bd6b7d299",
    name: "Electrical Repair",
    description: "Home electrical services",
    starting_price_etb: "400.00",
  },
  {
    id: "2ae2a98e-7e4d-4de9-b493-56c14863aa15",
    name: "Home Cleaning",
    description: "Residential cleaning services",
    starting_price_etb: "250.00",
  },
  {
    id: "fd61f6bb-88e3-469c-a3af-4eac426ec2b7",
    name: "Other Service",
    description: "Other local services",
    starting_price_etb: "200.00",
  },
  {
    id: "01df19a6-8d2e-4857-a45e-eb685d8cf802",
    name: "Phone Repair",
    description: "Phone screen and hardware repair",
    starting_price_etb: "350.00",
  },
  {
    id: "0007ed99-9d27-4345-9b5e-2fb10952aa82",
    name: "Plumbing",
    description: "Water and pipe repairs",
    starting_price_etb: "300.00",
  },
];

export default function ProviderRegister() {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("Wolkite, Ethiopia");
  const [category, setCategory] = useState("Computer Repair");
  const [experience, setExperience] = useState("");
  const [description, setDescription] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const selectedCategory = CATEGORIES.find((item) => item.name === category);

  const nextStep = () => {
    if (step === 1) {
      if (!fullName.trim() || !phone.trim()) {
        Alert.alert(
          "Missing information",
          "Please enter your full name and phone number.",
        );
        return;
      }

      if (fullName.trim().length < 2) {
        Alert.alert(
          "Invalid name",
          "Your full name must contain at least 2 characters.",
        );
        return;
      }

      if (phone.trim().length < 7) {
        Alert.alert(
          "Invalid phone number",
          "Please enter a valid phone number.",
        );
        return;
      }

      setStep(2);
      return;
    }

    if (step === 2) {
      const years = Number.parseInt(experience, 10);

      if (!selectedCategory || !experience.trim()) {
        Alert.alert(
          "Missing information",
          "Please select a category and enter your years of experience.",
        );
        return;
      }

      if (!Number.isInteger(years) || years < 0 || years > 80) {
        Alert.alert(
          "Invalid experience",
          "Enter a whole number from 0 to 80, for example: 3.",
        );
        return;
      }

      setStep(3);
    }
  };

  const previousStep = () => {
    if (isSubmitting) return;

    if (step > 1) {
      setStep((current) => current - 1);
    } else {
      router.back();
    }
  };

  const submitApplication = async () => {
    if (isSubmitting) return;

    if (!agreedToTerms) {
      Alert.alert(
        "Agreement required",
        "Please agree to the Provider Terms and Community Guidelines.",
      );
      return;
    }

    if (!fullName.trim() || !phone.trim()) {
      setStep(1);
      Alert.alert(
        "Missing information",
        "Enter your full name and phone number.",
      );
      return;
    }

    if (!selectedCategory || !experience.trim()) {
      setStep(2);
      Alert.alert(
        "Missing information",
        "Select a category and enter your experience.",
      );
      return;
    }

    const experienceYears = Number.parseInt(experience, 10);

    if (
      !Number.isInteger(experienceYears) ||
      experienceYears < 0 ||
      experienceYears > 80
    ) {
      setStep(2);
      Alert.alert(
        "Invalid experience",
        "Enter a whole number from 0 to 80, for example: 3.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Get the token belonging to the logged-in provider.
      const token = await getAuthToken();

      if (!token) {
        Alert.alert(
          "Login required",
          "Please sign in to your provider account before submitting your application.",
        );
        router.replace("/login");
        return;
      }

      // Submit the application to the backend and PostgreSQL.
      const result = await apiRequest<ProviderApplicationResponse>(
        "/providers/application",
        {
          method: "POST",
          body: JSON.stringify({
            businessName: businessName.trim() || fullName.trim(),
            phone: phone.trim(),
            location: location.trim() || "Wolkite, Ethiopia",
            categoryId: selectedCategory.id,
            experienceYears,
            description: description.trim(),
          }),
        },
        token,
      );

      // The backend supplies the real database provider ID.
      const profile: ProviderProfile = {
        providerId: result.provider.id,
        fullName: fullName.trim(),
        businessName:
          result.provider.business_name ||
          businessName.trim() ||
          fullName.trim(),
        phone: phone.trim(),
        location: location.trim() || "Wolkite, Ethiopia",
        category: selectedCategory.name,
        categoryId: selectedCategory.id,
        experience: `${experienceYears} years`,
        description: description.trim(),
        verificationStatus: "not_submitted",
        applicationStatus: result.provider.approval_status,
        updatedAt: new Date().toISOString(),
      };

      // Keep a local copy for the existing app screens.
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));

      // Continue only after the backend has accepted the application.
      router.push({
        pathname: "/provider-verification",
        params: {
          providerId: profile.providerId,
          providerName: profile.fullName,
        },
      });
    } catch (error) {
      console.error("Provider registration failed:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Your application could not be submitted.";

      Alert.alert("Application submission failed", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={previousStep}
            disabled={isSubmitting}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.dark} />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Become a Provider</Text>
            <Text style={styles.subtitle}>Step {step} of 3</Text>
          </View>

          <View style={styles.backButton} />
        </View>

        <View style={styles.progressRow}>
          {[1, 2, 3].map((item) => (
            <View
              key={item}
              style={[
                styles.progressBar,
                item <= step && styles.progressActive,
              ]}
            />
          ))}
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 1 && (
            <>
              <Intro
                icon="person-add-outline"
                title="Tell us about yourself"
                description="Create your professional profile so customers can discover your services."
              />

              <Field
                label="Full name *"
                placeholder="Your full name"
                value={fullName}
                onChangeText={setFullName}
                icon="person-outline"
              />

              <Field
                label="Business name"
                placeholder="Your business name"
                value={businessName}
                onChangeText={setBusinessName}
                icon="briefcase-outline"
              />

              <Field
                label="Phone number *"
                placeholder="+251 9XX XXX XXX"
                value={phone}
                onChangeText={setPhone}
                icon="call-outline"
                keyboardType="phone-pad"
              />

              <Field
                label="Service location"
                placeholder="City or area"
                value={location}
                onChangeText={setLocation}
                icon="location-outline"
              />
            </>
          )}

          {step === 2 && (
            <>
              <Intro
                icon="briefcase-outline"
                title="Your professional services"
                description="Tell customers what you do and how much experience you have."
              />

              <Text style={styles.label}>Main service category *</Text>

              <View style={styles.categoryGrid}>
                {CATEGORIES.map((item) => {
                  const selected = category === item.name;

                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setCategory(item.name)}
                      style={[
                        styles.categoryChip,
                        selected && styles.categorySelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          selected && styles.categoryTextSelected,
                        ]}
                      >
                        {item.name}
                      </Text>

                      {selected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={COLORS.white}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>

              <Field
                label="Years of experience *"
                placeholder="e.g. 3"
                value={experience}
                onChangeText={setExperience}
                icon="time-outline"
                keyboardType="phone-pad"
              />

              <Text style={styles.label}>Professional description</Text>

              <TextInput
                style={styles.textArea}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your skills and services..."
                placeholderTextColor="#94A3B8"
                multiline
                maxLength={400}
                textAlignVertical="top"
              />

              <Text style={styles.characterCount}>
                {description.length}/400
              </Text>
            </>
          )}

          {step === 3 && (
            <>
              <Intro
                icon="checkmark-done-outline"
                title="Review your application"
                description="Check your information before continuing to verification."
              />

              <ReviewCard
                title="Personal information"
                rows={[
                  ["Full name", fullName],
                  ["Business", businessName || fullName],
                  ["Phone", phone],
                  ["Location", location],
                ]}
                onEdit={() => setStep(1)}
              />

              <ReviewCard
                title="Professional information"
                rows={[
                  ["Category", category],
                  ["Experience", `${experience} years`],
                  ["Description", description || "Not provided"],
                ]}
                onEdit={() => setStep(2)}
              />

              <View style={styles.notice}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={24}
                  color={COLORS.primary}
                />

                <View style={styles.noticeTextWrap}>
                  <Text style={styles.noticeTitle}>
                    Verification is required
                  </Text>

                  <Text style={styles.noticeText}>
                    Your application will be submitted to ServiHub. You will
                    continue to identity verification before your provider
                    account can become active.
                  </Text>
                </View>
              </View>

              <Pressable
                style={styles.agreementRow}
                onPress={() => setAgreedToTerms((value) => !value)}
                accessibilityRole="checkbox"
                accessibilityState={{
                  checked: agreedToTerms,
                }}
              >
                <View
                  style={[
                    styles.checkbox,
                    !agreedToTerms && styles.checkboxEmpty,
                  ]}
                >
                  {agreedToTerms && (
                    <Ionicons name="checkmark" size={16} color={COLORS.white} />
                  )}
                </View>

                <Text style={styles.agreementText}>
                  I agree to ServiHub's Provider Terms and Community Guidelines.
                </Text>
              </Pressable>
            </>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.pressed,
              isSubmitting && styles.disabled,
            ]}
            onPress={step === 3 ? submitApplication : nextStep}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.continueText}>
                  {step === 3 ? "Submit Application" : "Continue"}
                </Text>

                <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
              </>
            )}
          </Pressable>

          <Text style={styles.footerText}>
            Your application is submitted securely to ServiHub.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Intro({
  icon,
  title,
  description,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.intro}>
      <View style={styles.introIcon}>
        <Ionicons name={icon} size={30} color={COLORS.primary} />
      </View>

      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  keyboardType,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  icon: keyof typeof Ionicons.glyphMap;
  keyboardType?: "default" | "phone-pad";
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrapper}>
        <Ionicons name={icon} size={20} color="#94A3B8" />

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType={keyboardType || "default"}
          autoCapitalize="sentences"
        />
      </View>
    </View>
  );
}

function ReviewCard({
  title,
  rows,
  onEdit,
}: {
  title: string;
  rows: [string, string][];
  onEdit: () => void;
}) {
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <Text style={styles.reviewTitle}>{title}</Text>

        <Pressable onPress={onEdit} hitSlop={8}>
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      </View>

      {rows.map(([label, value]) => (
        <View key={label} style={styles.reviewRow}>
          <Text style={styles.reviewLabel}>{label}</Text>
          <Text style={styles.reviewValue}>{value}</Text>
        </View>
      ))}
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
  header: {
    minHeight: 68,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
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
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.dark,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 3,
  },
  progressRow: {
    flexDirection: "row",
    gap: 6,
    padding: 16,
    paddingTop: 12,
    backgroundColor: COLORS.white,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  progressActive: {
    backgroundColor: COLORS.primary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  intro: {
    alignItems: "center",
    marginTop: 10,
    marginBottom: 28,
  },
  introIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  title: {
    fontSize: 23,
    fontWeight: "900",
    color: COLORS.dark,
    textAlign: "center",
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 8,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.dark,
    marginBottom: 8,
  },
  inputWrapper: {
    minHeight: 54,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    minHeight: 52,
    marginLeft: 10,
    color: COLORS.dark,
    fontSize: 13,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 24,
  },
  categoryChip: {
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  categorySelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  categoryTextSelected: {
    color: COLORS.white,
  },
  textArea: {
    minHeight: 125,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    color: COLORS.dark,
    fontSize: 13,
    lineHeight: 20,
  },
  characterCount: {
    textAlign: "right",
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 6,
  },
  reviewCard: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  reviewTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.dark,
  },
  editText: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primary,
  },
  reviewRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 8,
  },
  reviewLabel: {
    width: 90,
    fontSize: 11,
    color: COLORS.secondary,
  },
  reviewValue: {
    flex: 1,
    textAlign: "right",
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "700",
    color: COLORS.dark,
  },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 15,
    borderRadius: 16,
    backgroundColor: COLORS.lightBlue,
  },
  noticeTextWrap: {
    flex: 1,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#1E40AF",
  },
  noticeText: {
    fontSize: 11,
    lineHeight: 17,
    color: "#1D4ED8",
    marginTop: 5,
  },
  agreementRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    paddingVertical: 6,
  },
  checkbox: {
    width: 23,
    height: 23,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxEmpty: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  agreementText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.secondary,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  continueButton: {
    minHeight: 55,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  continueText: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.white,
  },
  pressed: {
    opacity: 0.82,
  },
  disabled: {
    opacity: 0.6,
  },
  footerText: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 10,
    marginTop: 9,
  },
});
