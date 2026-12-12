import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const { width } = Dimensions.get("window");

type Slide = {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const slides: Slide[] = [
  {
    id: "1",
    title: "Find trusted services\nnear you",
    description:
      "Discover reliable professionals for repairs, cleaning, design, technology and more.",
    icon: "search-outline",
  },
  {
    id: "2",
    title: "Choose the right\nprofessional",
    description:
      "Compare profiles, services, ratings and prices before making your decision.",
    icon: "people-outline",
  },
  {
    id: "3",
    title: "Book services\nwith confidence",
    description:
      "Request a service, choose your preferred time and track your booking easily.",
    icon: "calendar-outline",
  },
];

function Illustration({ slide }: { slide: Slide }) {
  return (
    <View style={styles.illustrationWrapper}>
      <View style={styles.backgroundCircleLarge} />
      <View style={styles.backgroundCircleSmall} />

      {/* Floating card 1 */}
      <View style={[styles.floatingCard, styles.cardTop]}>
        <View style={styles.smallIconContainer}>
          <Ionicons name="star" size={18} color="#F59E0B" />
        </View>

        <View>
          <Text style={styles.cardSmallText}>Trusted</Text>
          <Text style={styles.cardBoldText}>4.9 Rating</Text>
        </View>
      </View>

      {/* Main illustration */}
      <View style={styles.mainIllustration}>
        <View style={styles.iconCircle}>
          <Ionicons name={slide.icon} size={72} color="#2563EB" />
        </View>

        <View style={styles.innerCard}>
          <View style={styles.fakeLineLong} />
          <View style={styles.fakeLineShort} />

          <View style={styles.fakeRow}>
            <View style={styles.fakeAvatar} />
            <View style={styles.fakeLineMedium} />
            <Ionicons name="checkmark-circle" size={20} color="#22C55E" />
          </View>
        </View>
      </View>

      {/* Floating card 2 */}
      <View style={[styles.floatingCard, styles.cardBottom]}>
        <View style={styles.greenIconContainer}>
          <Ionicons name="checkmark" size={18} color="#16A34A" />
        </View>

        <View>
          <Text style={styles.cardSmallText}>Service</Text>
          <Text style={styles.cardBoldText}>Booked!</Text>
        </View>
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const flatListRef = useRef<FlatList<Slide>>(null);

  const scrollX = useRef(new Animated.Value(0)).current;

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;

    const index = Math.round(offsetX / width);

    setCurrentIndex(index);
  };

  const nextSlide = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      router.replace("/login");
    }
  };

  const skipOnboarding = () => {
    router.replace("/login");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.brandContainer}>
          <View style={styles.logo}>
            <Ionicons name="construct" size={20} color="#FFFFFF" />
          </View>

          <Text style={styles.brandText}>
            Servi<Text style={styles.brandAccent}>Hub</Text>
          </Text>
        </View>

        <Pressable
          onPress={skipOnboarding}
          style={({ pressed }) => [
            styles.skipButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      {/* Slides */}
      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          {
            useNativeDriver: false,
            listener: handleScroll,
          },
        )}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Illustration slide={item} />

            <View style={styles.textContainer}>
              <Text style={styles.title}>{item.title}</Text>

              <Text style={styles.description}>{item.description}</Text>
            </View>
          </View>
        )}
      />

      {/* Pagination */}
      <View style={styles.pagination}>
        {slides.map((_, index) => {
          const isActive = index === currentIndex;

          return (
            <View
              key={index}
              style={[styles.dot, isActive && styles.activeDot]}
            />
          );
        })}
      </View>

      {/* Bottom Action */}
      <View style={styles.bottomContainer}>
        <Pressable
          onPress={nextSlide}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {currentIndex === slides.length - 1 ? "Get Started" : "Continue"}
          </Text>

          <View style={styles.arrowContainer}>
            <Ionicons name="arrow-forward" size={20} color="#2563EB" />
          </View>
        </Pressable>

        <Text style={styles.bottomHint}>
          {currentIndex === 0
            ? "Find professionals you can trust"
            : currentIndex === 1
              ? "Quality services at your fingertips"
              : "Your service journey starts here"}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    height: 65,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
  },

  logo: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },

  brandText: {
    marginLeft: 9,
    fontSize: 21,
    fontWeight: "800",
    color: "#0F172A",
  },

  brandAccent: {
    color: "#2563EB",
  },

  skipButton: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },

  skipText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#64748B",
  },

  slide: {
    width,
    paddingHorizontal: 24,
  },

  illustrationWrapper: {
    height: 380,
    marginTop: 18,
    borderRadius: 32,
    backgroundColor: "#E8F0FF",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },

  backgroundCircleLarge: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#D5E4FF",
    top: 45,
    left: width / 2 - 140,
  },

  backgroundCircleSmall: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFFFFF",
    opacity: 0.5,
    top: 25,
    right: 25,
  },

  mainIllustration: {
    width: 210,
    height: 240,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 5,
  },

  iconCircle: {
    width: 125,
    height: 125,
    borderRadius: 63,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  innerCard: {
    width: 155,
    height: 65,
    borderRadius: 15,
    backgroundColor: "#F8FAFC",
    marginTop: 18,
    padding: 10,
  },

  fakeLineLong: {
    height: 7,
    width: 100,
    borderRadius: 5,
    backgroundColor: "#CBD5E1",
  },

  fakeLineShort: {
    height: 6,
    width: 60,
    borderRadius: 5,
    backgroundColor: "#E2E8F0",
    marginTop: 7,
  },

  fakeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },

  fakeAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#BFDBFE",
  },

  fakeLineMedium: {
    height: 6,
    width: 75,
    borderRadius: 5,
    backgroundColor: "#CBD5E1",
    marginLeft: 7,
    flex: 1,
  },

  floatingCard: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  cardTop: {
    top: 35,
    left: 18,
  },

  cardBottom: {
    bottom: 30,
    right: 18,
  },

  smallIconContainer: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  greenIconContainer: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  cardSmallText: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "600",
  },

  cardBoldText: {
    fontSize: 13,
    color: "#0F172A",
    fontWeight: "800",
    marginTop: 2,
  },

  textContainer: {
    paddingTop: 30,
    paddingHorizontal: 5,
  },

  title: {
    fontSize: 31,
    lineHeight: 39,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: -0.7,
  },

  description: {
    fontSize: 16,
    lineHeight: 25,
    color: "#64748B",
    marginTop: 13,
    maxWidth: 360,
  },

  pagination: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 29,
    gap: 7,
  },

  dot: {
    height: 7,
    width: 7,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
  },

  activeDot: {
    width: 25,
    backgroundColor: "#2563EB",
  },

  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },

  primaryButton: {
    height: 60,
    borderRadius: 18,
    backgroundColor: "#2563EB",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },

  arrowContainer: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },

  bottomHint: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 11,
  },

  pressed: {
    opacity: 0.6,
  },

  buttonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
});
