import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { apiRequest } from "../lib/api";

const C = {
  blue: "#2563EB",
  pale: "#EFF6FF",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  text: "#0F172A",
  sub: "#64748B",
  border: "#E2E8F0",
  green: "#16A34A",
  amber: "#F59E0B",
};

type Provider = {
  id: string;
  business_name: string;
  category_id: string;
  category_name: string;
  location: string | null;
  description: string | null;
  average_rating: string;
  review_count: number;
  full_name: string;
};

type Category = {
  id: string;
  name: string;
  description: string;
  starting_price_etb: string;
};

export default function ProviderPublicProfileScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    providerId?: string;
    providerName?: string;
    categoryId?: string;
    serviceId?: string;
    serviceName?: string;
    priceEtb?: string;
  }>();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      if (!params.providerId) {
        setError(
          "Provider ID is missing. Please return to Services and select a provider.",
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [providerResponse, categoryResponse] = await Promise.all([
          apiRequest<{ provider?: Provider } | Provider>(
            `/providers/${params.providerId}`,
          ),
          apiRequest<{ categories: Category[] }>("/categories"),
        ]);

        const providerData: Provider | undefined =
          "provider" in providerResponse
            ? providerResponse.provider
            : (providerResponse as Provider);

        if (!providerData) {
          throw new Error("This provider could not be found.");
        }

        const matchingCategory = categoryResponse.categories.find(
          (item) => item.id === providerData.category_id,
        );

        if (!isMounted) return;

        setProvider(providerData);
        setCategory(matchingCategory || null);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load provider profile.",
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [params.providerId]);

  const priceEtb = category?.starting_price_etb || params.priceEtb || "0";

  const formattedPrice = `${Number(priceEtb).toLocaleString()} ETB`;

  const book = () => {
    if (!provider) {
      Alert.alert("Provider unavailable", "Please try again.");
      return;
    }

    router.push({
      pathname: "/booking",
      params: {
        providerId: provider.id,
        providerName: provider.business_name,
        categoryId: provider.category_id,
        service: provider.category_name,
        priceEtb: priceEtb,
      },
    });
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.blue} />
        <Text style={styles.stateText}>Loading provider profile...</Text>
      </View>
    );
  }

  if (error || !provider) {
    return (
      <View style={styles.centerState}>
        <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
        <View style={styles.emptyIcon}>
          <Ionicons name="person-outline" size={38} color={C.blue} />
        </View>
        <Text style={styles.stateTitle}>Profile unavailable</Text>
        <Text style={styles.stateText}>
          {error || "Provider information could not be found."}
        </Text>
        <Pressable style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryButtonText}>Back to Services</Text>
        </Pressable>
      </View>
    );
  }

  const hasReviews = Number(provider.review_count) > 0;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* HEADER */}

        <View style={styles.nav}>
          <Pressable style={styles.navIcon} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </Pressable>

          <Text style={styles.navTitle}>Professional Profile</Text>

          <Pressable
            style={styles.navIcon}
            onPress={() => setFavorite((value) => !value)}
          >
            <Ionicons
              name={favorite ? "heart" : "heart-outline"}
              size={22}
              color={favorite ? "#E11D48" : C.text}
            />
          </Pressable>
        </View>

        {/* PROVIDER INFORMATION */}

        <View style={styles.profileCard}>
          <View style={styles.cover}>
            <View style={styles.coverShapeA} />
            <View style={styles.coverShapeB} />

            <View style={styles.avatar}>
              <Ionicons name="person" size={45} color={C.blue} />
              <View style={styles.avatarCheck}>
                <Ionicons name="checkmark" size={13} color={C.white} />
              </View>
            </View>
          </View>

          <View style={styles.profileBody}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{provider.business_name}</Text>

              <View style={styles.verified}>
                <Ionicons name="shield-checkmark" size={13} color={C.green} />
                <Text style={styles.verifiedText}>Approved</Text>
              </View>
            </View>

            <Text style={styles.profession}>{provider.category_name}</Text>

            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={15} color={C.sub} />
              <Text style={styles.metaText}>
                {provider.location || "Location not provided"}
              </Text>
            </View>

            <View style={styles.ratingRow}>
              {hasReviews ? (
                <>
                  <Ionicons name="star" size={17} color={C.amber} />
                  <Text style={styles.rating}>
                    {Number(provider.average_rating).toFixed(1)}
                  </Text>
                  <Text style={styles.metaText}>
                    ({provider.review_count} reviews)
                  </Text>
                </>
              ) : (
                <Text style={styles.noReviews}>
                  This provider has no customer reviews yet.
                </Text>
              )}
            </View>

            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>{provider.review_count}</Text>
                <Text style={styles.statLabel}>Reviews</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.stat}>
                <Text style={styles.statNumber}>ETB</Text>
                <Text style={styles.statLabel}>Local pricing</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.stat}>
                <Text style={styles.statNumber}>Approved</Text>
                <Text style={styles.statLabel}>Provider status</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ABOUT */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            About {provider.business_name}
          </Text>

          <Text style={styles.about}>
            {provider.description ||
              "This provider has not added a business description yet."}
          </Text>

          <View style={styles.chips}>
            <View style={styles.chip}>
              <Ionicons
                name="checkmark-circle-outline"
                size={15}
                color={C.green}
              />
              <Text style={styles.chipText}>Approved provider</Text>
            </View>

            <View style={styles.chip}>
              <Ionicons name="location-outline" size={15} color={C.blue} />
              <Text style={styles.chipText}>Local service</Text>
            </View>
          </View>
        </View>

        {/* SERVICE */}

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Service offered</Text>
              <Text style={styles.sectionSub}>
                Service category registered by this provider
              </Text>
            </View>

            <Text style={styles.count}>1 service</Text>
          </View>

          <View style={styles.serviceCard}>
            <View style={styles.serviceIcon}>
              <Ionicons name="construct-outline" size={23} color={C.blue} />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>{provider.category_name}</Text>

              <Text style={styles.serviceDetail}>
                {category?.description || "Professional local service"}
              </Text>

              <Text style={styles.price}>Starting from {formattedPrice}</Text>
            </View>
          </View>
        </View>

        {/* REVIEWS */}

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Customer reviews</Text>
              <Text style={styles.sectionSub}>Feedback from customers</Text>
            </View>

            <View style={styles.score}>
              <Ionicons name="star" size={14} color={C.amber} />
              <Text style={styles.scoreText}>
                {hasReviews
                  ? Number(provider.average_rating).toFixed(1)
                  : "New"}
              </Text>
            </View>
          </View>

          <View style={styles.noReviewCard}>
            <Ionicons name="chatbox-ellipses-outline" size={27} color={C.sub} />
            <Text style={styles.noReviewTitle}>
              {hasReviews
                ? `${provider.review_count} reviews recorded`
                : "No customer reviews yet"}
            </Text>
            <Text style={styles.noReviewText}>
              {hasReviews
                ? "The provider's average rating is shown above. Individual review details are not available on this profile yet."
                : "Customer feedback will appear here after customers complete and review bookings."}
            </Text>
          </View>
        </View>

        {/* TRUST INFORMATION */}

        <View style={styles.trustCard}>
          <View style={styles.trustIcon}>
            <Ionicons
              name="shield-checkmark-outline"
              size={23}
              color={C.green}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.trustTitle}>Book with confidence</Text>
            <Text style={styles.trustText}>
              Review the service and starting price before booking. Confirm the
              final service details and price with the professional before work
              begins.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* BOOKING BAR */}

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>Starting from</Text>
          <Text style={styles.bottomPrice}>{formattedPrice}</Text>
        </View>

        <Pressable style={styles.primaryButton} onPress={book}>
          <Text style={styles.primaryButtonText}>Book a Service</Text>
          <Ionicons name="arrow-forward" size={18} color={C.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingBottom: 112 },

  centerState: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },
  stateTitle: {
    color: C.text,
    fontSize: 19,
    fontWeight: "800",
    marginTop: 15,
  },
  stateText: {
    color: C.sub,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: C.blue,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 13,
  },
  retryButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "800",
  },

  nav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 14,
  },
  navIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  navTitle: { color: C.text, fontSize: 16, fontWeight: "800" },

  profileCard: {
    marginHorizontal: 18,
    backgroundColor: C.white,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
  },
  cover: {
    height: 116,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  coverShapeA: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "#DBEAFE",
    top: -100,
    left: -25,
  },
  coverShapeB: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#BFDBFE",
    bottom: -105,
    right: -15,
  },
  avatar: {
    position: "absolute",
    bottom: -31,
    left: 22,
    width: 82,
    height: 82,
    borderRadius: 27,
    borderWidth: 4,
    borderColor: C.white,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  avatarCheck: {
    position: "absolute",
    right: -2,
    bottom: 0,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: C.green,
    borderWidth: 2,
    borderColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },
  profileBody: {
    paddingHorizontal: 19,
    paddingTop: 43,
    paddingBottom: 17,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  name: { color: C.text, fontSize: 23, fontWeight: "900" },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "#DCFCE7",
  },
  verifiedText: { color: C.green, fontSize: 11, fontWeight: "800" },
  profession: {
    color: C.sub,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 5,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    flexWrap: "wrap",
  },
  metaText: { color: C.sub, fontSize: 12, marginLeft: 4 },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 14,
  },
  rating: {
    color: C.text,
    fontSize: 14,
    fontWeight: "900",
    marginLeft: 5,
  },
  noReviews: { color: C.sub, fontSize: 11 },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  stat: { flex: 1, alignItems: "center" },
  statNumber: {
    color: C.text,
    fontSize: 13,
    fontWeight: "900",
    textAlign: "center",
  },
  statLabel: {
    color: C.sub,
    fontSize: 10,
    textAlign: "center",
    marginTop: 5,
  },
  statDivider: { width: 1, height: 31, backgroundColor: C.border },

  section: { marginTop: 25, paddingHorizontal: 18 },
  sectionTitle: { color: C.text, fontSize: 18, fontWeight: "900" },
  about: {
    color: C.sub,
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chipText: { color: C.sub, fontSize: 11, fontWeight: "700" },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  sectionSub: { color: C.sub, fontSize: 12, marginTop: 4 },
  count: {
    color: C.blue,
    fontSize: 11,
    fontWeight: "800",
    backgroundColor: C.pale,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
  },
  serviceIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceInfo: { flex: 1 },
  serviceName: { color: C.text, fontSize: 13, fontWeight: "800" },
  serviceDetail: {
    color: C.sub,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  price: { color: C.blue, fontSize: 12, fontWeight: "900", marginTop: 6 },

  score: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  scoreText: { color: C.text, fontSize: 13, fontWeight: "900" },
  noReviewCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    padding: 18,
    alignItems: "center",
  },
  noReviewTitle: {
    color: C.text,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 10,
  },
  noReviewText: {
    color: C.sub,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 6,
  },

  trustCard: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 18,
    marginTop: 25,
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    borderRadius: 18,
    padding: 15,
  },
  trustIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },
  trustTitle: { color: C.text, fontSize: 13, fontWeight: "900" },
  trustText: {
    color: C.sub,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  bottomLabel: { color: C.sub, fontSize: 10 },
  bottomPrice: {
    color: C.text,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 3,
  },
  primaryButton: {
    flex: 1,
    height: 52,
    borderRadius: 15,
    backgroundColor: C.blue,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  primaryButtonText: {
    color: C.white,
    fontSize: 13,
    fontWeight: "900",
  },
});
