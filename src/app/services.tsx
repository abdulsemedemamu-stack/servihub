import React, { useEffect, useMemo, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import { apiRequest } from "../lib/api";

type Category = {
  id: string;
  name: string;
  description: string;
  starting_price_etb: string;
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

type Service = {
  id: string;
  name: string;
  categoryId: string;
  category: string;
  description: string;
  location: string;
  price: string;
  priceEtb: string;
  rating: string;
  reviews: number;
  icon: keyof typeof Ionicons.glyphMap;
  popular?: boolean;
};

const getCategoryIcon = (
  categoryName: string,
): keyof typeof Ionicons.glyphMap => {
  const name = categoryName.toLowerCase();

  if (name.includes("computer")) return "laptop-outline";
  if (name.includes("phone")) return "phone-portrait-outline";
  if (name.includes("electrical")) return "flash-outline";
  if (name.includes("clean")) return "sparkles-outline";
  if (name.includes("plumb")) return "water-outline";

  return "construct-outline";
};

export default function ServicesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadServices = async () => {
      try {
        setLoading(true);
        setError("");

        const [categoryResponse, providerResponse] = await Promise.all([
          apiRequest<{ categories: Category[] }>("/categories"),
          apiRequest<{ providers: Provider[] }>("/providers"),
        ]);

        if (!isMounted) return;

        setCategories(categoryResponse.categories || []);
        setProviders(providerResponse.providers || []);
      } catch (err) {
        if (!isMounted) return;

        const message =
          err instanceof Error
            ? err.message
            : "Unable to load services from the server.";

        setError(message);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadServices();

    return () => {
      isMounted = false;
    };
  }, []);

  const services: Service[] = useMemo(() => {
    return providers.map((provider) => {
      const category = categories.find(
        (item) => item.id === provider.category_id,
      );

      const priceEtb = category?.starting_price_etb || "0";

      return {
        id: provider.id,
        name: provider.business_name,
        categoryId: provider.category_id,
        category: provider.category_name,
        description:
          provider.description ||
          category?.description ||
          "Professional local service",
        location: provider.location || "Location not provided",
        priceEtb,
        price: `From ${Number(priceEtb).toLocaleString()} ETB`,
        rating: provider.average_rating || "0",
        reviews: Number(provider.review_count || 0),
        icon: getCategoryIcon(provider.category_name),
      };
    });
  }, [providers, categories]);

  const categoryNames = useMemo(() => {
    return ["All", ...categories.map((category) => category.name)];
  }, [categories]);

  const filteredServices = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return services.filter((service) => {
      const categoryMatch =
        selectedCategory === "All" || service.category === selectedCategory;

      const searchMatch =
        !searchText ||
        service.name.toLowerCase().includes(searchText) ||
        service.category.toLowerCase().includes(searchText) ||
        service.description.toLowerCase().includes(searchText) ||
        service.location.toLowerCase().includes(searchText);

      return categoryMatch && searchMatch;
    });
  }, [services, selectedCategory, search]);

  const toggleFavorite = (id: string) => {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const openProviderProfile = (item: Service) => {
    router.push({
      pathname: "/provider-public-profile",
      params: {
        providerId: item.id,
        providerName: item.name,
        categoryId: item.categoryId,
        serviceId: item.categoryId,
        serviceName: item.category,
        priceEtb: item.priceEtb,
      },
    });
  };

  const renderService = ({ item }: { item: Service }) => {
    const isFavorite = favorites.includes(item.id);

    return (
      <Pressable
        style={styles.serviceCard}
        onPress={() => openProviderProfile(item)}
      >
        <View style={styles.serviceVisual}>
          <View style={styles.serviceIcon}>
            <Ionicons name={item.icon} size={31} color="#2563EB" />
          </View>

          <Pressable
            style={styles.favoriteButton}
            onPress={(event) => {
              event.stopPropagation();
              toggleFavorite(item.id);
            }}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={19}
              color={isFavorite ? "#EF4444" : "#334155"}
            />
          </Pressable>
        </View>

        <View style={styles.serviceContent}>
          <Text style={styles.serviceName} numberOfLines={1}>
            {item.name}
          </Text>

          <Text style={styles.serviceCategory} numberOfLines={1}>
            {item.category}
          </Text>

          <Text style={styles.serviceDescription} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={12} color="#64748B" />
            <Text style={styles.locationText} numberOfLines={1}>
              {item.location}
            </Text>
          </View>

          <View style={styles.serviceBottom}>
            <View style={styles.ratingContainer}>
              {item.reviews > 0 ? (
                <>
                  <Ionicons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.rating}>
                    {Number(item.rating).toFixed(1)}
                  </Text>
                  <Text style={styles.reviews}>({item.reviews})</Text>
                </>
              ) : (
                <Text style={styles.noReviews}>No reviews yet</Text>
              )}
            </View>

            <Text style={styles.price}>{item.price}</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* HEADER */}

        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Services</Text>

            <Text style={styles.headerSubtitle}>
              Find the right professional
            </Text>
          </View>

          <View style={styles.filterButton}>
            <Ionicons name="options-outline" size={21} color="#0F172A" />
          </View>
        </View>

        {/* SEARCH */}

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={21} color="#64748B" />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search services or providers..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={20} color="#94A3B8" />
            </Pressable>
          )}
        </View>

        {/* CATEGORIES */}

        <View style={styles.categorySection}>
          <Text style={styles.categoryTitle}>Categories</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categoryNames.map((category) => {
              const active = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryChip,
                    active && styles.categoryChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      active && styles.categoryChipTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* RESULT HEADER */}

        <View style={styles.resultHeader}>
          <View>
            <Text style={styles.resultTitle}>
              {selectedCategory === "All"
                ? "Available providers"
                : selectedCategory}
            </Text>

            <Text style={styles.resultCount}>
              {filteredServices.length} providers available
            </Text>
          </View>

          <View style={styles.sortButton}>
            <Ionicons name="swap-vertical" size={16} color="#2563EB" />
            <Text style={styles.sortText}>Sort</Text>
          </View>
        </View>

        {/* LOADING */}

        {loading ? (
          <View style={styles.messageState}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.messageText}>
              Loading services from database...
            </Text>
          </View>
        ) : error ? (
          /* ERROR */

          <View style={styles.messageState}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="cloud-offline-outline"
                size={38}
                color="#2563EB"
              />
            </View>

            <Text style={styles.emptyTitle}>Could not load services</Text>

            <Text style={styles.emptyText}>{error}</Text>

            <Pressable
              style={styles.clearButton}
              onPress={() => {
                setLoading(true);
                setError("");

                Promise.all([
                  apiRequest<{ categories: Category[] }>("/categories"),
                  apiRequest<{ providers: Provider[] }>("/providers"),
                ])
                  .then(([categoryResponse, providerResponse]) => {
                    setCategories(categoryResponse.categories || []);
                    setProviders(providerResponse.providers || []);
                  })
                  .catch((err) => {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Unable to load services.",
                    );
                  })
                  .finally(() => setLoading(false));
              }}
            >
              <Text style={styles.clearButtonText}>Try again</Text>
            </Pressable>
          </View>
        ) : filteredServices.length > 0 ? (
          /* PROVIDERS */

          <FlatList
            data={filteredServices}
            keyExtractor={(item) => item.id}
            renderItem={renderService}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.serviceList}
            columnWrapperStyle={styles.columnWrapper}
            numColumns={2}
          />
        ) : (
          /* EMPTY STATE */

          <View style={styles.messageState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={38} color="#2563EB" />
            </View>

            <Text style={styles.emptyTitle}>No providers found</Text>

            <Text style={styles.emptyText}>
              There are no approved providers in this category yet. Try another
              category or search.
            </Text>

            <Pressable
              style={styles.clearButton}
              onPress={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
            >
              <Text style={styles.clearButtonText}>Clear filters</Text>
            </Pressable>
          </View>
        )}

        {/* BOTTOM NAV */}

        <View style={styles.bottomNav}>
          <Pressable
            style={styles.navItem}
            onPress={() => router.replace("/home")}
          >
            <Ionicons name="home-outline" size={22} color="#64748B" />
            <Text style={styles.navText}>Home</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <View style={styles.activeNavIcon}>
              <Ionicons name="grid" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.activeNavText}>Services</Text>
          </Pressable>

          <Pressable
            style={styles.addButton}
            onPress={() => router.push("/booking")}
          >
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => router.push("/bookings")}
          >
            <Ionicons name="calendar-outline" size={22} color="#64748B" />
            <Text style={styles.navText}>Bookings</Text>
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => router.push("/login")}
          >
            <Ionicons name="person-outline" size={22} color="#64748B" />
            <Text style={styles.navText}>Profile</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  container: {
    flex: 1,
    paddingHorizontal: 18,
  },

  header: {
    height: 70,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitleContainer: {
    flex: 1,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  headerSubtitle: {
    marginTop: 2,
    fontSize: 11,
    color: "#94A3B8",
  },

  filterButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  searchContainer: {
    height: 56,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
  },

  categorySection: {
    marginTop: 23,
  },

  categoryTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 11,
  },

  categoryList: {
    gap: 8,
    paddingRight: 20,
  },

  categoryChip: {
    paddingHorizontal: 16,
    height: 38,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
  },

  categoryChipActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  categoryChipText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "700",
  },

  categoryChipTextActive: {
    color: "#FFFFFF",
  },

  resultHeader: {
    marginTop: 24,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  resultTitle: {
    fontSize: 18,
    color: "#0F172A",
    fontWeight: "800",
  },

  resultCount: {
    marginTop: 3,
    fontSize: 11,
    color: "#94A3B8",
  },

  sortButton: {
    height: 35,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  sortText: {
    fontSize: 11,
    color: "#2563EB",
    fontWeight: "800",
  },

  serviceList: {
    paddingBottom: 110,
  },

  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 14,
  },

  serviceCard: {
    width: "48.3%",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },

  serviceVisual: {
    height: 120,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },

  serviceIcon: {
    width: 67,
    height: 67,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  favoriteButton: {
    position: "absolute",
    right: 9,
    top: 9,
    width: 31,
    height: 31,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  serviceContent: {
    padding: 12,
  },

  serviceName: {
    fontSize: 14,
    color: "#0F172A",
    fontWeight: "800",
  },

  serviceCategory: {
    marginTop: 4,
    fontSize: 11,
    color: "#2563EB",
    fontWeight: "700",
  },

  serviceDescription: {
    marginTop: 5,
    fontSize: 10.5,
    color: "#64748B",
    lineHeight: 15,
    minHeight: 30,
  },

  locationContainer: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  locationText: {
    flex: 1,
    fontSize: 9,
    color: "#64748B",
  },

  serviceBottom: {
    marginTop: 12,
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 7,
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 15,
  },

  rating: {
    marginLeft: 3,
    fontSize: 10.5,
    color: "#0F172A",
    fontWeight: "800",
  },

  reviews: {
    marginLeft: 3,
    fontSize: 9,
    color: "#94A3B8",
  },

  noReviews: {
    fontSize: 9,
    color: "#94A3B8",
  },

  price: {
    fontSize: 11,
    color: "#2563EB",
    fontWeight: "800",
  },

  messageState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 80,
    paddingHorizontal: 15,
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 28,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
  },

  emptyText: {
    marginTop: 7,
    maxWidth: 280,
    textAlign: "center",
    color: "#64748B",
    fontSize: 13,
    lineHeight: 19,
  },

  messageText: {
    marginTop: 14,
    fontSize: 13,
    color: "#64748B",
  },

  clearButton: {
    marginTop: 20,
    backgroundColor: "#2563EB",
    borderRadius: 13,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },

  clearButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
  },

  bottomNav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 8,
    height: 70,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 5,
    shadowColor: "#0F172A",
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 8,
  },

  navItem: {
    width: 62,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  navText: {
    fontSize: 9,
    color: "#64748B",
    fontWeight: "600",
  },

  activeNavIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },

  activeNavText: {
    fontSize: 9,
    color: "#2563EB",
    fontWeight: "800",
  },

  addButton: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "#0F172A",
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    borderWidth: 4,
    borderColor: "#F8FAFC",
  },
});
