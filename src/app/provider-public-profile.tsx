import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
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
  amber: "#F59E0B",
};

const SERVICES = [
  {
    id: "computer-repair",
    name: "Computer Repair",
    detail: "Diagnosis and hardware troubleshooting",
    price: "$15",
    icon: "laptop-outline" as const,
  },
  {
    id: "software-installation",
    name: "Software Installation",
    detail: "Operating system, drivers and apps",
    price: "$12",
    icon: "download-outline" as const,
  },
  {
    id: "laptop-maintenance",
    name: "Laptop Maintenance",
    detail: "Cleaning and performance optimization",
    price: "$20",
    icon: "construct-outline" as const,
  },
];

const REVIEWS = [
  {
    name: "Hanna M.",
    date: "2 days ago",
    stars: 5,
    text: "Very professional and patient. He explained the problem clearly and fixed my laptop quickly.",
  },
  {
    name: "Yonas K.",
    date: "1 week ago",
    stars: 5,
    text: "Great service and fair pricing. I would definitely book again.",
  },
  {
    name: "Meron T.",
    date: "2 weeks ago",
    stars: 4,
    text: "Friendly, on time, and helpful. The whole process was smooth.",
  },
];

export default function ProviderPublicProfileScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    providerId?: string;
    serviceId?: string;
    serviceName?: string;
  }>();

  const [favorite, setFavorite] = useState(false);
  const [allReviews, setAllReviews] = useState(false);

  const selected =
    SERVICES.find((s) => s.id === params.serviceId) ||
    SERVICES.find((s) => s.name === params.serviceName);

  const book = (serviceName?: string) => {
    router.push({
      pathname: "/booking",
      params: {
        provider: "Samuel Tech",
        service: serviceName || selected?.name || "Computer Repair",
        providerId: params.providerId || "samuel-tech",
      },
    });
  };

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.nav}>
          <Pressable style={styles.navIcon} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={C.text} />
          </Pressable>

          <Text style={styles.navTitle}>Professional Profile</Text>

          <Pressable
            style={styles.navIcon}
            onPress={() => setFavorite((v) => !v)}
          >
            <Ionicons
              name={favorite ? "heart" : "heart-outline"}
              size={22}
              color={favorite ? "#E11D48" : C.text}
            />
          </Pressable>
        </View>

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
              <Text style={styles.name}>Samuel Tech</Text>

              <View style={styles.verified}>
                <Ionicons name="shield-checkmark" size={13} color={C.green} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            </View>

            <Text style={styles.profession}>Computer & IT Specialist</Text>

            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={15} color={C.sub} />
              <Text style={styles.metaText}>Wolkite, Ethiopia</Text>
              <View style={styles.dot} />
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Available</Text>
            </View>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={17} color={C.amber} />
              <Text style={styles.rating}>4.9</Text>
              <Text style={styles.metaText}>(128 reviews)</Text>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.metaText}>28 jobs completed</Text>
            </View>

            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>3+</Text>
                <Text style={styles.statLabel}>Years experience</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.stat}>
                <Text style={styles.statNumber}>98%</Text>
                <Text style={styles.statLabel}>Satisfaction</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.stat}>
                <Text style={styles.statNumber}>~30 min</Text>
                <Text style={styles.statLabel}>Response time</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Samuel</Text>

          <Text style={styles.about}>
            I help people solve everyday computer and technology problems with
            reliable, friendly service. From diagnosing hardware issues to
            installing software and improving laptop performance, I focus on
            clear communication and quality work.
          </Text>

          <View style={styles.chips}>
            <View style={styles.chip}>
              <Ionicons
                name="checkmark-circle-outline"
                size={15}
                color={C.green}
              />
              <Text style={styles.chipText}>Quality service</Text>
            </View>

            <View style={styles.chip}>
              <Ionicons name="time-outline" size={15} color={C.blue} />
              <Text style={styles.chipText}>On-time</Text>
            </View>

            <View style={styles.chip}>
              <Ionicons name="wallet-outline" size={15} color={C.blue} />
              <Text style={styles.chipText}>Fair pricing</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Services offered</Text>
              <Text style={styles.sectionSub}>Choose the service you need</Text>
            </View>

            <Text style={styles.count}>3 services</Text>
          </View>

          {SERVICES.map((service) => {
            const active = selected?.id === service.id;

            return (
              <View
                key={service.id}
                style={[styles.serviceCard, active && styles.activeService]}
              >
                <View style={styles.serviceIcon}>
                  <Ionicons name={service.icon} size={23} color={C.blue} />
                </View>

                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDetail}>{service.detail}</Text>
                  <Text style={styles.price}>From {service.price}</Text>
                </View>

                <Pressable
                  style={[styles.smallBook, active && styles.smallBookActive]}
                  onPress={() => book(service.name)}
                >
                  <Text
                    style={[
                      styles.smallBookText,
                      active && styles.smallBookTextActive,
                    ]}
                  >
                    Book
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <View>
              <Text style={styles.sectionTitle}>Customer reviews</Text>
              <Text style={styles.sectionSub}>
                Feedback from recent customers
              </Text>
            </View>

            <View style={styles.score}>
              <Ionicons name="star" size={14} color={C.amber} />
              <Text style={styles.scoreText}>4.9</Text>
            </View>
          </View>

          {(allReviews ? REVIEWS : REVIEWS.slice(0, 2)).map((review, index) => (
            <View key={index} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewerAvatar}>
                  <Text style={styles.initial}>{review.name[0]}</Text>
                </View>

                <View style={styles.reviewerInfo}>
                  <Text style={styles.reviewerName}>{review.name}</Text>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>

                <View style={styles.stars}>
                  {Array.from({
                    length: review.stars,
                  }).map((_, i) => (
                    <Ionicons key={i} name="star" size={12} color={C.amber} />
                  ))}
                </View>
              </View>

              <Text style={styles.reviewText}>{review.text}</Text>
            </View>
          ))}

          <Pressable
            style={styles.seeReviews}
            onPress={() => setAllReviews((v) => !v)}
          >
            <Text style={styles.seeReviewsText}>
              {allReviews ? "Show fewer reviews" : "See all reviews"}
            </Text>
            <Ionicons
              name={allReviews ? "chevron-up" : "chevron-forward"}
              size={16}
              color={C.blue}
            />
          </Pressable>
        </View>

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
              Confirm service details and price with the professional before
              work begins. Your booking details stay organized in ServiHub.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.bottomLabel}>Services from</Text>
          <Text style={styles.bottomPrice}>{selected?.price || "$12"}</Text>
        </View>

        <Pressable style={styles.primaryButton} onPress={() => book()}>
          <Text style={styles.primaryButtonText}>
            {selected ? `Book ${selected.name}` : "Book a Service"}
          </Text>
          <Ionicons name="arrow-forward" size={18} color={C.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingBottom: 112 },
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
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.sub,
    marginHorizontal: 8,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.green,
    marginRight: 5,
  },
  onlineText: { color: C.green, fontSize: 12, fontWeight: "700" },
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
  bullet: { color: C.sub, marginHorizontal: 8 },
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
  statNumber: { color: C.text, fontSize: 15, fontWeight: "900" },
  statLabel: {
    color: C.sub,
    fontSize: 10,
    textAlign: "center",
    marginTop: 5,
  },
  statDivider: {
    width: 1,
    height: 31,
    backgroundColor: C.border,
  },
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
  activeService: { borderColor: C.blue, backgroundColor: "#F8FBFF" },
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
  smallBook: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: C.pale,
  },
  smallBookActive: { backgroundColor: C.blue },
  smallBookText: { color: C.blue, fontSize: 12, fontWeight: "800" },
  smallBookTextActive: { color: C.white },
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
  reviewCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    padding: 14,
    marginBottom: 10,
  },
  reviewHeader: { flexDirection: "row", alignItems: "center" },
  reviewerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: C.pale,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { color: C.blue, fontSize: 15, fontWeight: "900" },
  reviewerInfo: { flex: 1, marginLeft: 10 },
  reviewerName: { color: C.text, fontSize: 12, fontWeight: "800" },
  reviewDate: { color: C.sub, fontSize: 10, marginTop: 3 },
  stars: { flexDirection: "row", gap: 2 },
  reviewText: {
    color: C.sub,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 12,
  },
  seeReviews: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 12,
  },
  seeReviewsText: { color: C.blue, fontSize: 13, fontWeight: "800" },
  trustCard: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 18,
    marginTop: 12,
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
    fontSize: 21,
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
