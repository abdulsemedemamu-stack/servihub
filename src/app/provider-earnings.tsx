import React, { useState } from "react";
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

import ProviderBottomNav from "../components/ProviderBottomNav";

type Period = "Week" | "Month" | "Year";

const transactions = [
  {
    service: "Computer Repair",
    customer: "Abdulsemed Emamu",
    date: "Sep 29, 2026",
    amount: "$15.00",
  },
  {
    service: "Phone Repair",
    customer: "Hanna Bekele",
    date: "Sep 28, 2026",
    amount: "$25.00",
  },
  {
    service: "Software Installation",
    customer: "Yonas Tesfaye",
    date: "Sep 27, 2026",
    amount: "$12.00",
  },
  {
    service: "Laptop Maintenance",
    customer: "Meron Alemu",
    date: "Sep 26, 2026",
    amount: "$20.00",
  },
];

export default function ProviderEarnings() {
  const [period, setPeriod] = useState<Period>("Month");

  const showWithdraw = () => {
    Alert.alert(
      "Withdraw Earnings",
      "Payment and withdrawal functionality will be connected to the backend later."
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color="#0F172A"
              />
            </Pressable>

            <View style={styles.headerText}>
              <Text style={styles.title}>Earnings</Text>
              <Text style={styles.subtitle}>
                Track your provider income
              </Text>
            </View>

            <View style={styles.headerSpacer} />
          </View>

          {/* BALANCE */}
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>
              AVAILABLE BALANCE
            </Text>

            <Text style={styles.balanceAmount}>
              $428.00
            </Text>

            <Text style={styles.balanceHint}>
              Ready to withdraw
            </Text>

            <Pressable
              style={styles.withdrawButton}
              onPress={showWithdraw}
            >
              <Ionicons
                name="arrow-up-circle-outline"
                size={19}
                color="#2563EB"
              />

              <Text style={styles.withdrawText}>
                Withdraw Earnings
              </Text>
            </Pressable>
          </View>

          {/* PERIOD */}
          <View style={styles.periodCard}>
            {(["Week", "Month", "Year"] as Period[]).map(
              (item) => (
                <Pressable
                  key={item}
                  onPress={() => setPeriod(item)}
                  style={[
                    styles.periodButton,
                    period === item &&
                      styles.periodButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.periodText,
                      period === item &&
                        styles.periodTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              )
            )}
          </View>

          {/* STATS */}
          <View style={styles.statsGrid}>
            <Stat
              icon="trending-up-outline"
              title="Total earned"
              value="$684.50"
            />

            <Stat
              icon="checkmark-circle-outline"
              title="Completed jobs"
              value="28"
            />

            <Stat
              icon="cash-outline"
              title="Average job"
              value="$24.45"
            />

            <Stat
              icon="remove-circle-outline"
              title="Platform fees"
              value="$34.20"
            />
          </View>

          {/* CHART */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                Earnings overview
              </Text>

              <Text style={styles.sectionSubtitle}>
                {period} performance
              </Text>
            </View>

            <View style={styles.growth}>
              <Ionicons
                name="trending-up"
                size={14}
                color="#16A34A"
              />

              <Text style={styles.growthText}>
                +18.4%
              </Text>
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartAmountRow}>
              <Text style={styles.chartAmount}>
                $684.50
              </Text>

              <Text style={styles.chartPeriod}>
                This {period.toLowerCase()}
              </Text>
            </View>

            <View style={styles.chart}>
              {[35, 55, 42, 70, 58, 85, 68].map(
                (height, index) => (
                  <View
                    key={index}
                    style={styles.chartColumn}
                  >
                    <View
                      style={[
                        styles.chartBar,
                        { height: height * 1.5 },
                      ]}
                    />
                    <Text style={styles.chartDay}>
                      {["M", "T", "W", "T", "F", "S", "S"][
                        index
                      ]}
                    </Text>
                  </View>
                )
              )}
            </View>
          </View>

          {/* RECENT */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>
                Recent earnings
              </Text>

              <Text style={styles.sectionSubtitle}>
                Latest completed services
              </Text>
            </View>

            <Pressable
              onPress={() =>
                Alert.alert(
                  "All Transactions",
                  "Transaction history will be connected to the backend later."
                )
              }
            >
              <Text style={styles.viewAll}>View all</Text>
            </Pressable>
          </View>

          <View style={styles.transactionsCard}>
            {transactions.map((transaction, index) => (
              <View
                key={`${transaction.service}-${index}`}
                style={[
                  styles.transaction,
                  index === transactions.length - 1 &&
                    styles.lastTransaction,
                ]}
              >
                <View style={styles.transactionIcon}>
                  <Ionicons
                    name="checkmark"
                    size={18}
                    color="#16A34A"
                  />
                </View>

                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionService}>
                    {transaction.service}
                  </Text>

                  <Text style={styles.transactionCustomer}>
                    {transaction.customer}
                  </Text>

                  <Text style={styles.transactionDate}>
                    {transaction.date}
                  </Text>
                </View>

                <Text style={styles.transactionAmount}>
                  +{transaction.amount}
                </Text>
              </View>
            ))}
          </View>

          {/* TIP */}
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons
                name="bulb-outline"
                size={22}
                color="#F59E0B"
              />
            </View>

            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>
                Grow your earnings
              </Text>

              <Text style={styles.tipText}>
                Keep your profile updated, respond quickly,
                and maintain great reviews to attract more
                customers.
              </Text>
            </View>
          </View>
        </ScrollView>

        <ProviderBottomNav active="earnings" />
      </View>
    </SafeAreaView>
  );
}

function Stat({
  icon,
  title,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  value: string;
}) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <Ionicons name={icon} size={20} color="#2563EB" />
      </View>

      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    marginLeft: 13,
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0F172A",
  },

  subtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 3,
  },

  headerSpacer: {
    width: 44,
  },

  balanceCard: {
    backgroundColor: "#2563EB",
    borderRadius: 22,
    padding: 21,
    marginBottom: 16,
  },

  balanceLabel: {
    color: "#DBEAFE",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
  },

  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
    marginTop: 5,
  },

  balanceHint: {
    color: "#DBEAFE",
    fontSize: 12,
    marginTop: 3,
  },

  withdrawButton: {
    marginTop: 18,
    height: 46,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  withdrawText: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "800",
  },

  periodCard: {
    height: 50,
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 5,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 15,
  },

  periodButton: {
    flex: 1,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  periodButtonActive: {
    backgroundColor: "#EFF6FF",
  },

  periodText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "700",
  },

  periodTextActive: {
    color: "#2563EB",
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 25,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },

  statTitle: {
    fontSize: 11,
    color: "#64748B",
  },

  statValue: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    marginTop: 3,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  sectionSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 3,
  },

  growth: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },

  growthText: {
    fontSize: 11,
    color: "#16A34A",
    fontWeight: "800",
  },

  chartCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 25,
  },

  chartAmountRow: {
    marginBottom: 18,
  },

  chartAmount: {
    fontSize: 25,
    fontWeight: "900",
    color: "#0F172A",
  },

  chartPeriod: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },

  chart: {
    height: 150,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },

  chartColumn: {
    height: "100%",
    width: 28,
    justifyContent: "flex-end",
    alignItems: "center",
  },

  chartBar: {
    width: 15,
    borderRadius: 8,
    backgroundColor: "#2563EB",
    marginBottom: 8,
  },

  chartDay: {
    position: "absolute",
    bottom: -19,
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "600",
  },

  viewAll: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
  },

  transactionsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 15,
    marginBottom: 16,
  },

  transaction: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  lastTransaction: {
    borderBottomWidth: 0,
  },

  transactionIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  transactionInfo: {
    flex: 1,
  },

  transactionService: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },

  transactionCustomer: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },

  transactionDate: {
    fontSize: 10,
    color: "#94A3B8",
    marginTop: 2,
  },

  transactionAmount: {
    fontSize: 13,
    color: "#16A34A",
    fontWeight: "900",
  },

  tipCard: {
    flexDirection: "row",
    backgroundColor: "#FFFBEB",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 15,
  },

  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  tipContent: {
    flex: 1,
  },

  tipTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#92400E",
  },

  tipText: {
    fontSize: 11,
    color: "#92400E",
    lineHeight: 17,
    marginTop: 3,
  },
});