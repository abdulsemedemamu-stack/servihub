import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

type JobStatus = "confirmed" | "completed";

type Job = {
  id: string;
  service: string;
  customer: string;
  time: string;
  duration: string;
  location: string;
  price: string;
  status: JobStatus;
};

const days = [
  { day: "MON", date: "28", month: "Sep" },
  { day: "TUE", date: "29", month: "Sep" },
  { day: "WED", date: "30", month: "Sep" },
  { day: "THU", date: "01", month: "Oct" },
  { day: "FRI", date: "02", month: "Oct" },
  { day: "SAT", date: "03", month: "Oct" },
];

const jobsByDate: Record<string, Job[]> = {
  "29": [
    {
      id: "SVH-1024",
      service: "Computer Repair",
      customer: "Abdulsemed Emamu",
      time: "10:30 AM",
      duration: "1 hour",
      location: "Wolkite, Ethiopia",
      price: "$15",
      status: "confirmed",
    },
    {
      id: "SVH-1028",
      service: "Software Installation",
      customer: "Meron Alemu",
      time: "02:00 PM",
      duration: "45 min",
      location: "Wolkite, Ethiopia",
      price: "$12",
      status: "confirmed",
    },
  ],

  "30": [
    {
      id: "SVH-1029",
      service: "Phone Repair",
      customer: "Hanna Bekele",
      time: "09:30 AM",
      duration: "1 hour",
      location: "Wolkite, Ethiopia",
      price: "$25",
      status: "confirmed",
    },
  ],

  "01": [
    {
      id: "SVH-1030",
      service: "Laptop Maintenance",
      customer: "Yonas Tesfaye",
      time: "11:00 AM",
      duration: "1.5 hours",
      location: "Wolkite, Ethiopia",
      price: "$20",
      status: "confirmed",
    },
  ],

  "02": [
    {
      id: "SVH-1031",
      service: "Computer Repair",
      customer: "Sara Kassa",
      time: "03:00 PM",
      duration: "1 hour",
      location: "Wolkite, Ethiopia",
      price: "$15",
      status: "confirmed",
    },
  ],
};

export default function ProviderSchedule() {
  const [selectedDate, setSelectedDate] = useState("29");

  const selectedJobs = useMemo(
    () => jobsByDate[selectedDate] || [],
    [selectedDate],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.headerButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>My Schedule</Text>
            <Text style={styles.headerSubtitle}>Manage your appointments</Text>
          </View>

          <Pressable
            style={styles.headerButton}
            onPress={() =>
              Alert.alert(
                "Calendar",
                "Full calendar synchronization will be connected later.",
              )
            }
          >
            <Ionicons name="calendar-outline" size={21} color="#2563EB" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Month Header */}
          <View style={styles.monthHeader}>
            <View>
              <Text style={styles.monthTitle}>September 2026</Text>
              <Text style={styles.monthSubtitle}>
                Your upcoming appointments
              </Text>
            </View>

            <Pressable
              style={styles.todayButton}
              onPress={() => setSelectedDate("29")}
            >
              <Text style={styles.todayText}>Today</Text>
            </Pressable>
          </View>

          {/* Date Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.dateList}
          >
            {days.map((item) => {
              const active = selectedDate === item.date;

              return (
                <Pressable
                  key={`${item.month}-${item.date}`}
                  style={[styles.dateCard, active && styles.dateCardActive]}
                  onPress={() => setSelectedDate(item.date)}
                >
                  <Text
                    style={[styles.dayText, active && styles.activeDateText]}
                  >
                    {item.day}
                  </Text>

                  <Text
                    style={[styles.dateText, active && styles.activeDateText]}
                  >
                    {item.date}
                  </Text>

                  <Text
                    style={[styles.monthText, active && styles.activeDateText]}
                  >
                    {item.month}
                  </Text>

                  {jobsByDate[item.date]?.length ? (
                    <View
                      style={[styles.dateDot, active && styles.dateDotActive]}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Daily Summary */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons name="briefcase-outline" size={23} color="#2563EB" />
            </View>

            <View style={styles.summaryContent}>
              <Text style={styles.summaryTitle}>
                {selectedJobs.length} appointment
                {selectedJobs.length !== 1 ? "s" : ""}
              </Text>

              <Text style={styles.summaryText}>
                {selectedJobs.length > 0
                  ? "You have scheduled jobs on this day."
                  : "No appointments scheduled for this day."}
              </Text>
            </View>
          </View>

          {/* Schedule */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Today's Schedule</Text>
              <Text style={styles.sectionSubtitle}>
                {selectedJobs.length} scheduled job
                {selectedJobs.length !== 1 ? "s" : ""}
              </Text>
            </View>

            <View style={styles.availableBadge}>
              <View style={styles.availableDot} />
              <Text style={styles.availableText}>Available</Text>
            </View>
          </View>

          {/* Timeline */}
          {selectedJobs.length > 0 ? (
            <View style={styles.timeline}>
              {selectedJobs.map((job, index) => (
                <View key={job.id} style={styles.timelineRow}>
                  {/* Time */}
                  <View style={styles.timeColumn}>
                    <Text style={styles.timeText}>{job.time}</Text>

                    <Text style={styles.durationText}>{job.duration}</Text>
                  </View>

                  {/* Line */}
                  <View style={styles.timelineColumn}>
                    <View style={styles.timelineDot} />

                    {index !== selectedJobs.length - 1 && (
                      <View style={styles.timelineLine} />
                    )}
                  </View>

                  {/* Job */}
                  <JobCard
                    job={job}
                    onPress={() =>
                      Alert.alert(
                        job.service,
                        `Customer: ${job.customer}\n\nLocation: ${job.location}\n\nPrice: ${job.price}`,
                      )
                    }
                  />
                </View>
              ))}
            </View>
          ) : (
            <EmptySchedule />
          )}

          {/* Availability */}
          <View style={styles.availabilityCard}>
            <View style={styles.availabilityTop}>
              <View>
                <Text style={styles.availabilityTitle}>Availability</Text>

                <Text style={styles.availabilitySubtitle}>
                  Customers can book you during your available hours.
                </Text>
              </View>

              <View style={styles.onlineBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>

            <View style={styles.hoursRow}>
              <View style={styles.hourItem}>
                <Text style={styles.hourLabel}>Monday - Friday</Text>
                <Text style={styles.hourValue}>09:00 AM - 06:00 PM</Text>
              </View>

              <View style={styles.hourItem}>
                <Text style={styles.hourLabel}>Saturday</Text>
                <Text style={styles.hourValue}>10:00 AM - 04:00 PM</Text>
              </View>
            </View>

            <Pressable
              style={styles.editAvailability}
              onPress={() =>
                Alert.alert(
                  "Availability",
                  "Availability editing will be connected to the backend later.",
                )
              }
            >
              <Ionicons name="create-outline" size={18} color="#2563EB" />

              <Text style={styles.editAvailabilityText}>Edit availability</Text>
            </Pressable>
          </View>

          {/* Bottom tip */}
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb-outline" size={21} color="#F59E0B" />
            </View>

            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Keep your schedule updated</Text>

              <Text style={styles.tipText}>
                Accurate availability helps customers choose appointment times
                that work for you.
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          <NavItem
            icon="grid-outline"
            label="Dashboard"
            onPress={() => router.replace("/provider-dashboard")}
          />

          <NavItem
            icon="calendar"
            label="Bookings"
            onPress={() => router.replace("/provider-bookings")}
          />

          <NavItem icon="time" label="Schedule" active onPress={() => {}} />

          <NavItem
            icon="person-outline"
            label="Profile"
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "Provider profile management will be added later.",
              )
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

/* ---------------- JOB CARD ---------------- */

function JobCard({ job, onPress }: { job: Job; onPress: () => void }) {
  return (
    <Pressable style={styles.jobCard} onPress={onPress}>
      <View style={styles.jobTop}>
        <View style={styles.jobIcon}>
          <Ionicons name="construct-outline" size={21} color="#2563EB" />
        </View>

        <View style={styles.jobStatus}>
          <View style={styles.confirmedDot} />
          <Text style={styles.confirmedText}>Confirmed</Text>
        </View>
      </View>

      <Text style={styles.jobTitle}>{job.service}</Text>

      <Text style={styles.customerName}>{job.customer}</Text>

      <View style={styles.jobDetail}>
        <Ionicons name="location-outline" size={15} color="#64748B" />

        <Text style={styles.jobDetailText}>{job.location}</Text>
      </View>

      <View style={styles.jobBottom}>
        <Text style={styles.jobPrice}>{job.price}</Text>

        <View style={styles.viewDetails}>
          <Text style={styles.viewDetailsText}>Details</Text>

          <Ionicons name="chevron-forward" size={15} color="#2563EB" />
        </View>
      </View>
    </Pressable>
  );
}

/* ---------------- EMPTY ---------------- */

function EmptySchedule() {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIcon}>
        <Ionicons name="calendar-clear-outline" size={32} color="#2563EB" />
      </View>

      <Text style={styles.emptyTitle}>Your day is free</Text>

      <Text style={styles.emptyText}>
        You don't have any appointments scheduled for this day. Enjoy your free
        time or make yourself available for new bookings.
      </Text>
    </View>
  );
}

/* ---------------- NAV ITEM ---------------- */

function NavItem({
  icon,
  label,
  active = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.navItem} onPress={onPress}>
      <Ionicons name={icon} size={22} color={active ? "#2563EB" : "#94A3B8"} />

      <Text style={[styles.navLabel, active && styles.navLabelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  header: {
    height: 74,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },

  headerCenter: {
    flex: 1,
    marginHorizontal: 12,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  headerSubtitle: {
    marginTop: 3,
    fontSize: 12,
    color: "#64748B",
  },

  content: {
    padding: 18,
    paddingBottom: 120,
  },

  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  monthTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
  },

  monthSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748B",
  },

  todayButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
  },

  todayText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#2563EB",
  },

  dateList: {
    gap: 9,
    paddingBottom: 18,
  },

  dateCard: {
    width: 66,
    height: 88,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  dateCardActive: {
    backgroundColor: "#2563EB",
    borderColor: "#2563EB",
  },

  dayText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#94A3B8",
  },

  dateText: {
    marginTop: 3,
    fontSize: 23,
    fontWeight: "900",
    color: "#0F172A",
  },

  monthText: {
    marginTop: 2,
    fontSize: 9,
    fontWeight: "700",
    color: "#64748B",
  },

  activeDateText: {
    color: "#FFFFFF",
  },

  dateDot: {
    position: "absolute",
    bottom: 7,
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#2563EB",
  },

  dateDotActive: {
    backgroundColor: "#FFFFFF",
  },

  summaryCard: {
    padding: 15,
    borderRadius: 18,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    flexDirection: "row",
    marginBottom: 22,
  },

  summaryIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  summaryContent: {
    flex: 1,
    marginLeft: 11,
  },

  summaryTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },

  summaryText: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: "#64748B",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748B",
  },

  availableBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: "#F0FDF4",
  },

  availableDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#22C55E",
    marginRight: 5,
  },

  availableText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#15803D",
  },

  timeline: {
    marginBottom: 20,
  },

  timelineRow: {
    flexDirection: "row",
    minHeight: 155,
  },

  timeColumn: {
    width: 70,
    paddingTop: 5,
  },

  timeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
  },

  durationText: {
    marginTop: 4,
    fontSize: 9,
    color: "#94A3B8",
  },

  timelineColumn: {
    width: 25,
    alignItems: "center",
  },

  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#2563EB",
    borderWidth: 3,
    borderColor: "#DBEAFE",
  },

  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: "#DBEAFE",
    marginTop: 4,
  },

  jobCard: {
    flex: 1,
    marginLeft: 8,
    marginBottom: 14,
    padding: 15,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  jobTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  jobIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  jobStatus: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#F0FDF4",
  },

  confirmedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22C55E",
    marginRight: 5,
  },

  confirmedText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#15803D",
  },

  jobTitle: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: "900",
    color: "#0F172A",
  },

  customerName: {
    marginTop: 4,
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
  },

  jobDetail: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 11,
  },

  jobDetailText: {
    marginLeft: 5,
    fontSize: 10,
    color: "#64748B",
  },

  jobBottom: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  jobPrice: {
    fontSize: 15,
    fontWeight: "900",
    color: "#2563EB",
  },

  viewDetails: {
    flexDirection: "row",
    alignItems: "center",
  },

  viewDetailsText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2563EB",
    marginRight: 2,
  },

  emptyCard: {
    padding: 30,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    marginBottom: 20,
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 14,
    fontSize: 17,
    fontWeight: "900",
    color: "#0F172A",
  },

  emptyText: {
    marginTop: 7,
    fontSize: 12,
    lineHeight: 18,
    color: "#64748B",
    textAlign: "center",
  },

  availabilityCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 14,
  },

  availabilityTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  availabilityTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },

  availabilitySubtitle: {
    marginTop: 4,
    maxWidth: 230,
    fontSize: 11,
    lineHeight: 17,
    color: "#64748B",
  },

  onlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    backgroundColor: "#F0FDF4",
    borderRadius: 9,
  },

  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22C55E",
    marginRight: 5,
  },

  onlineText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#15803D",
  },

  hoursRow: {
    marginTop: 17,
    gap: 12,
  },

  hourItem: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
  },

  hourLabel: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },

  hourValue: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },

  editAvailability: {
    marginTop: 13,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },

  editAvailabilityText: {
    marginLeft: 6,
    fontSize: 11,
    fontWeight: "800",
    color: "#2563EB",
  },

  tipCard: {
    padding: 15,
    borderRadius: 18,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FEF3C7",
    flexDirection: "row",
  },

  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  tipContent: {
    flex: 1,
    marginLeft: 10,
  },

  tipTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },

  tipText: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: "#64748B",
  },

  bottomNav: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 82,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 8,
  },

  navItem: {
    minWidth: 70,
    alignItems: "center",
    justifyContent: "center",
  },

  navLabel: {
    marginTop: 5,
    fontSize: 10,
    fontWeight: "600",
    color: "#94A3B8",
  },

  navLabelActive: {
    color: "#2563EB",
    fontWeight: "800",
  },
});
