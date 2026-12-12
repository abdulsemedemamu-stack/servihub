import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Pressable,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

type IconName = keyof typeof Ionicons.glyphMap;

type Category = {
  name: string;
  icon: IconName;
  color: string;
  background: string;
};

type Service = {
  id: string;
  name: string;
  description: string;
  price: string;
  rating: string;
  icon: IconName;
};

const categories: Category[] = [
  {
    name: "Cleaning",
    icon: "sparkles-outline",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  {
    name: "Technology",
    icon: "laptop-outline",
    color: "#7C3AED",
    background: "#F5F3FF",
  },
  {
    name: "Electrical",
    icon: "flash-outline",
    color: "#D97706",
    background: "#FFFBEB",
  },
  {
    name: "Beauty",
    icon: "cut-outline",
    color: "#DB2777",
    background: "#FDF2F8",
  },
  {
    name: "Moving",
    icon: "cube-outline",
    color: "#059669",
    background: "#ECFDF5",
  },
  {
    name: "Plumbing",
    icon: "water-outline",
    color: "#0284C7",
    background: "#F0F9FF",
  },
];

const services: Service[] = [
  {
    id: "1",
    name: "Home Cleaning",
    description: "Professional home cleaning",
    price: "From $12",
    rating: "4.9",
    icon: "sparkles-outline",
  },
  {
    id: "2",
    name: "Computer Repair",
    description: "Laptop and computer repair",
    price: "From $15",
    rating: "4.9",
    icon: "laptop-outline",
  },
  {
    id: "3",
    name: "Phone Repair",
    description: "Screen and hardware repair",
    price: "From $10",
    rating: "4.8",
    icon: "phone-portrait-outline",
  },
  {
    id: "4",
    name: "Electrical Repair",
    description: "Home electrical services",
    price: "From $20",
    rating: "4.9",
    icon: "flash-outline",
  },
];

export default function HomeScreen() {
  const [search, setSearch] = useState("");

  const openServices = () => {
    router.push("/services");
  };

  const openBookings = () => {
    router.push("/bookings");
  };

  const openNotifications = () => {
    router.push("/notifications");
  };

  const openBooking = () => {
    router.push("/booking");
  };

  const openProfile = () => {
    router.push("/login");
  };

  const openService = (service: Service) => {
    router.push({
      pathname: "/provider-public-profile",
      params: {
        serviceId: service.id,
        serviceName: service.name,
      },
    });
  };

  const searchServices = () => {
    router.push("/services");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Welcome to ServiHub</Text>
              <Text style={styles.headerTitle}>
                Find the right professional
              </Text>
            </View>

            <Pressable
              style={styles.notificationButton}
              onPress={openNotifications}
              accessibilityRole="button"
              accessibilityLabel="Open notifications"
            >
              <Ionicons
                name="notifications-outline"
                size={23}
                color="#0F172A"
              />
              <View style={styles.notificationDot} />
            </Pressable>
          </View>

          {/* LOCATION */}
          <Pressable
            style={styles.locationContainer}
            onPress={() => router.push("/services")}
          >
            <Ionicons name="location-outline" size={19} color="#2563EB" />
            <View style={styles.locationTextContainer}>
              <Text style={styles.locationLabel}>Your location</Text>
              <Text style={styles.locationValue}>
                Choose a service location
              </Text>
            </View>
            <Ionicons name="chevron-down" size={18} color="#64748B" />
          </Pressable>

          {/* SEARCH */}
          <Pressable style={styles.searchContainer} onPress={searchServices}>
            <Ionicons name="search" size={21} color="#64748B" />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="What service do you need?"
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              returnKeyType="search"
              onSubmitEditing={searchServices}
            />

            <Pressable
              style={styles.searchButton}
              onPress={searchServices}
              accessibilityRole="button"
              accessibilityLabel="Search services"
            >
              <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
            </Pressable>
          </Pressable>

          {/* PROMOTION */}
          <View style={styles.promoCard}>
            <View style={styles.promoTextContainer}>
              <Text style={styles.promoSmall}>SERVIHUB SERVICES</Text>
              <Text style={styles.promoTitle}>
                Quality services,
                {"\n"}right at your door.
              </Text>
              <Text style={styles.promoDescription}>
                Find trusted professionals for your needs.
              </Text>

              <Pressable style={styles.promoButton} onPress={openServices}>
                <Text style={styles.promoButtonText}>Explore services</Text>
                <Ionicons name="arrow-forward" size={16} color="#2563EB" />
              </Pressable>
            </View>

            <View style={styles.promoIcon}>
              <Ionicons name="home" size={55} color="#FFFFFF" />
              <Ionicons
                name="checkmark-circle"
                size={24}
                color="#BFDBFE"
                style={styles.promoCheck}
              />
            </View>
          </View>

          {/* CATEGORIES */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Categories</Text>
              <Text style={styles.sectionSubtitle}>
                Find services by category
              </Text>
            </View>

            <Pressable onPress={openServices}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          <View style={styles.categoryGrid}>
            {categories.map((category) => (
              <Pressable
                key={category.name}
                style={styles.categoryItem}
                onPress={openServices}
              >
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: category.background },
                  ]}
                >
                  <Ionicons
                    name={category.icon}
                    size={27}
                    color={category.color}
                  />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
              </Pressable>
            ))}
          </View>

          {/* POPULAR SERVICES */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Popular services</Text>
              <Text style={styles.sectionSubtitle}>
                Services customers love
              </Text>
            </View>

            <Pressable onPress={openServices}>
              <Text style={styles.seeAll}>See all</Text>
            </Pressable>
          </View>

          <View style={styles.serviceList}>
            {services.map((service) => (
              <Pressable
                key={service.id}
                style={styles.serviceCard}
                onPress={() => openService(service)}
              >
                <View style={styles.serviceIcon}>
                  <Ionicons name={service.icon} size={27} color="#2563EB" />
                </View>

                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDescription}>
                    {service.description}
                  </Text>

                  <View style={styles.serviceMeta}>
                    <Ionicons name="star" size={13} color="#F59E0B" />
                    <Text style={styles.rating}>{service.rating}</Text>
                    <Text style={styles.servicePrice}>{service.price}</Text>
                  </View>
                </View>

                <Ionicons name="chevron-forward" size={19} color="#94A3B8" />
              </Pressable>
            ))}
          </View>

          {/* BOTTOM SPACE */}
          <View style={styles.bottomSpace} />
        </ScrollView>

        {/* BOTTOM NAVIGATION */}
        <View style={styles.bottomNav}>
          <Pressable
            style={styles.navItem}
            onPress={() => router.replace("/home")}
            accessibilityRole="button"
            accessibilityLabel="Home"
          >
            <Ionicons name="home" size={22} color="#2563EB" />
            <Text style={styles.activeNavText}>Home</Text>
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => router.push("/services")}
            accessibilityRole="button"
            accessibilityLabel="Services"
          >
            <Ionicons name="grid-outline" size={22} color="#64748B" />
            <Text style={styles.navText}>Services</Text>
          </Pressable>

          <Pressable
            style={styles.addButton}
            onPress={openBooking}
            accessibilityRole="button"
            accessibilityLabel="Create a booking"
          >
            <Ionicons name="add" size={30} color="#FFFFFF" />
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={openBookings}
            accessibilityRole="button"
            accessibilityLabel="Bookings"
          >
            <Ionicons name="calendar-outline" size={22} color="#64748B" />
            <Text style={styles.navText}>Bookings</Text>
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={openProfile}
            accessibilityRole="button"
            accessibilityLabel="Profile"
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
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "600",
  },
  headerTitle: {
    marginTop: 5,
    color: "#0F172A",
    fontSize: 19,
    fontWeight: "800",
  },
  notificationButton: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 13,
    marginBottom: 14,
  },
  locationTextContainer: {
    flex: 1,
    marginLeft: 9,
  },
  locationLabel: {
    fontSize: 10,
    color: "#94A3B8",
  },
  locationValue: {
    fontSize: 13,
    color: "#0F172A",
    fontWeight: "700",
    marginTop: 2,
  },
  searchContainer: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 13,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    marginLeft: 9,
    fontSize: 13,
    color: "#0F172A",
  },
  searchButton: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  promoCard: {
    minHeight: 185,
    borderRadius: 22,
    backgroundColor: "#1D4ED8",
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
    marginBottom: 27,
  },
  promoTextContainer: {
    flex: 1,
  },
  promoSmall: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: "#BFDBFE",
  },
  promoTitle: {
    fontSize: 21,
    fontWeight: "900",
    lineHeight: 27,
    color: "#FFFFFF",
    marginTop: 9,
  },
  promoDescription: {
    fontSize: 10,
    lineHeight: 16,
    color: "#DBEAFE",
    marginTop: 7,
    maxWidth: 205,
  },
  promoButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 13,
  },
  promoButtonText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2563EB",
  },
  promoIcon: {
    width: 82,
    height: 82,
    borderRadius: 27,
    backgroundColor: "#3B82F6",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  promoCheck: {
    position: "absolute",
    right: -3,
    bottom: -3,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
  },
  sectionSubtitle: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: "800",
    color: "#2563EB",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 27,
  },
  categoryItem: {
    width: "31%",
    alignItems: "center",
    marginBottom: 17,
  },
  categoryIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryName: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
    marginTop: 8,
  },
  serviceList: {
    gap: 11,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
  },
  serviceIcon: {
    width: 55,
    height: 55,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  serviceInfo: {
    flex: 1,
    marginLeft: 12,
  },
  serviceName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  serviceDescription: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 4,
  },
  serviceMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
  },
  rating: {
    fontSize: 10,
    fontWeight: "800",
    color: "#334155",
    marginLeft: 4,
  },
  servicePrice: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2563EB",
    marginLeft: 12,
  },
  bottomSpace: {
    height: 25,
  },
  bottomNav: {
    height: 76,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 5,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  navText: {
    fontSize: 9,
    color: "#64748B",
    fontWeight: "600",
  },
  activeNavText: {
    fontSize: 9,
    color: "#2563EB",
    fontWeight: "800",
  },
  addButton: {
    width: 49,
    height: 49,
    borderRadius: 17,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    marginTop: -20,
    borderWidth: 4,
    borderColor: "#F8FAFC",
  },
});
