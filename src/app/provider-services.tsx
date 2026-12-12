import React, { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

type Service = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string;
  duration: string;
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
};

const initialServices: Service[] = [
  {
    id: "1",
    name: "Computer Repair",
    category: "Technology",
    description: "Hardware diagnostics, repair and troubleshooting.",
    price: "15",
    duration: "1 hour",
    icon: "laptop-outline",
    active: true,
  },
  {
    id: "2",
    name: "Phone Repair",
    category: "Technology",
    description: "Screen, battery and hardware repair services.",
    price: "10",
    duration: "1 hour",
    icon: "phone-portrait-outline",
    active: true,
  },
  {
    id: "3",
    name: "Software Installation",
    category: "Technology",
    description: "Operating system, drivers and software setup.",
    price: "12",
    duration: "45 min",
    icon: "code-slash-outline",
    active: true,
  },
  {
    id: "4",
    name: "Laptop Maintenance",
    category: "Technology",
    description: "Cleaning, optimization and performance service.",
    price: "20",
    duration: "1.5 hours",
    icon: "hardware-chip-outline",
    active: false,
  },
];

export default function ProviderServices() {
  const [services, setServices] = useState(initialServices);
  const [modalVisible, setModalVisible] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");

  const activeCount = services.filter((service) => service.active).length;

  const toggleService = (id: string) => {
    setServices((current) =>
      current.map((service) =>
        service.id === id ? { ...service, active: !service.active } : service,
      ),
    );
  };

  const addService = () => {
    if (
      !name.trim() ||
      !category.trim() ||
      !description.trim() ||
      !price.trim() ||
      !duration.trim()
    ) {
      Alert.alert("Missing information", "Please complete all service fields.");
      return;
    }

    const newService: Service = {
      id: Date.now().toString(),
      name: name.trim(),
      category: category.trim(),
      description: description.trim(),
      price: price.trim(),
      duration: duration.trim(),
      icon: "construct-outline",
      active: true,
    };

    setServices((current) => [newService, ...current]);

    setName("");
    setCategory("");
    setDescription("");
    setPrice("");
    setDuration("");
    setModalVisible(false);

    Alert.alert(
      "Service Added",
      "Your new service has been added successfully.",
    );
  };

  const deleteService = (id: string, serviceName: string) => {
    Alert.alert(
      "Remove Service",
      `Are you sure you want to remove "${serviceName}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setServices((current) =>
              current.filter((service) => service.id !== id),
            );
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.headerButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </Pressable>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>My Services</Text>

            <Text style={styles.headerSubtitle}>Manage what you offer</Text>
          </View>

          <Pressable
            style={styles.headerButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={24} color="#2563EB" />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* Intro */}
          <View style={styles.introCard}>
            <View style={styles.introIcon}>
              <Ionicons name="briefcase-outline" size={25} color="#2563EB" />
            </View>

            <View style={styles.introContent}>
              <Text style={styles.introTitle}>Your professional services</Text>

              <Text style={styles.introText}>
                Add and manage the services customers can book from your
                provider profile.
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons name="briefcase-outline" size={19} color="#2563EB" />
              </View>

              <Text style={styles.statNumber}>{services.length}</Text>

              <Text style={styles.statLabel}>Total Services</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={19}
                  color="#16A34A"
                />
              </View>

              <Text style={styles.statNumber}>{activeCount}</Text>

              <Text style={styles.statLabel}>Active Services</Text>
            </View>
          </View>

          {/* Add Button */}
          <Pressable
            style={styles.addServiceButton}
            onPress={() => setModalVisible(true)}
          >
            <View style={styles.addIcon}>
              <Ionicons name="add" size={23} color="#FFFFFF" />
            </View>

            <View style={styles.addTextContainer}>
              <Text style={styles.addTitle}>Add a new service</Text>

              <Text style={styles.addSubtitle}>
                Offer another service to customers
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#2563EB" />
          </Pressable>

          {/* Section Header */}
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Your Services</Text>

              <Text style={styles.sectionSubtitle}>
                {services.length} services listed
              </Text>
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>{activeCount} Active</Text>
            </View>
          </View>

          {/* Services */}
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onToggle={() => toggleService(service.id)}
              onDelete={() => deleteService(service.id, service.name)}
            />
          ))}

          {/* Bottom Tip */}
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb-outline" size={21} color="#F59E0B" />
            </View>

            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>Keep your prices accurate</Text>

              <Text style={styles.tipText}>
                Clear pricing and service descriptions help customers understand
                exactly what they are booking.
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
            icon="calendar-outline"
            label="Bookings"
            onPress={() => router.replace("/provider-bookings")}
          />

          <NavItem
            icon="briefcase"
            label="Services"
            active
            onPress={() => {}}
          />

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

        {/* Add Service Modal */}
        <Modal
          visible={modalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>Add New Service</Text>

                  <Text style={styles.modalSubtitle}>
                    Create a service customers can book
                  </Text>
                </View>

                <Pressable
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Ionicons name="close" size={21} color="#475569" />
                </Pressable>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <InputField
                  label="Service name"
                  placeholder="e.g. Computer Repair"
                  value={name}
                  onChangeText={setName}
                  icon="briefcase-outline"
                />

                <InputField
                  label="Category"
                  placeholder="e.g. Technology"
                  value={category}
                  onChangeText={setCategory}
                  icon="grid-outline"
                />

                <InputField
                  label="Description"
                  placeholder="Describe your service"
                  value={description}
                  onChangeText={setDescription}
                  icon="document-text-outline"
                  multiline
                />

                <View style={styles.inputRow}>
                  <View style={styles.halfInput}>
                    <InputField
                      label="Price ($)"
                      placeholder="15"
                      value={price}
                      onChangeText={setPrice}
                      icon="cash-outline"
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={styles.halfInput}>
                    <InputField
                      label="Duration"
                      placeholder="1 hour"
                      value={duration}
                      onChangeText={setDuration}
                      icon="time-outline"
                    />
                  </View>
                </View>

                <Pressable style={styles.saveButton} onPress={addService}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={21}
                    color="#FFFFFF"
                  />

                  <Text style={styles.saveButtonText}>Add Service</Text>
                </Pressable>

                <Pressable
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

/* ---------------- SERVICE CARD ---------------- */

function ServiceCard({
  service,
  onToggle,
  onDelete,
}: {
  service: Service;
  onToggle: () => void;
  onDelete: () => void;
}) {
  return (
    <View
      style={[
        styles.serviceCard,
        !service.active && styles.serviceCardInactive,
      ]}
    >
      <View style={styles.serviceTop}>
        <View style={styles.serviceIcon}>
          <Ionicons
            name={service.icon}
            size={24}
            color={service.active ? "#2563EB" : "#94A3B8"}
          />
        </View>

        <View style={styles.serviceMain}>
          <View style={styles.serviceTitleRow}>
            <Text style={styles.serviceName}>{service.name}</Text>

            <View
              style={[
                styles.statusBadge,
                service.active ? styles.activeStatus : styles.inactiveStatus,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  service.active
                    ? styles.activeStatusText
                    : styles.inactiveStatusText,
                ]}
              >
                {service.active ? "ACTIVE" : "OFF"}
              </Text>
            </View>
          </View>

          <Text style={styles.serviceCategory}>{service.category}</Text>
        </View>
      </View>

      <Text style={styles.serviceDescription}>{service.description}</Text>

      <View style={styles.serviceInfoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="cash-outline" size={16} color="#64748B" />

          <Text style={styles.infoText}>From ${service.price}</Text>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={16} color="#64748B" />

          <Text style={styles.infoText}>{service.duration}</Text>
        </View>
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.serviceActions}>
        <View style={styles.visibilityRow}>
          <View>
            <Text style={styles.visibilityTitle}>Available for booking</Text>

            <Text style={styles.visibilitySubtitle}>
              {service.active
                ? "Customers can book this service"
                : "Hidden from customers"}
            </Text>
          </View>

          <Switch
            value={service.active}
            onValueChange={onToggle}
            trackColor={{
              false: "#CBD5E1",
              true: "#93C5FD",
            }}
            thumbColor={service.active ? "#2563EB" : "#F8FAFC"}
          />
        </View>

        <View style={styles.actionButtons}>
          <Pressable
            style={styles.editButton}
            onPress={() =>
              Alert.alert(
                "Edit Service",
                "Service editing will be connected to the backend later.",
              )
            }
          >
            <Ionicons name="create-outline" size={17} color="#2563EB" />

            <Text style={styles.editButtonText}>Edit</Text>
          </Pressable>

          <Pressable style={styles.deleteButton} onPress={onDelete}>
            <Ionicons name="trash-outline" size={17} color="#DC2626" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/* ---------------- INPUT ---------------- */

function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  multiline = false,
  keyboardType = "default",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  icon: keyof typeof Ionicons.glyphMap;
  multiline?: boolean;
  keyboardType?: "default" | "numeric";
}) {
  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>

      <View style={[styles.inputWrapper, multiline && styles.multilineWrapper]}>
        <Ionicons
          name={icon}
          size={18}
          color="#94A3B8"
          style={styles.inputIcon}
        />

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          style={[styles.input, multiline && styles.multilineInput]}
          multiline={multiline}
          keyboardType={keyboardType}
          textAlignVertical={multiline ? "top" : "center"}
        />
      </View>
    </View>
  );
}

/* ---------------- NAV ---------------- */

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
    alignItems: "center",
    justifyContent: "center",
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

  introCard: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    marginBottom: 14,
  },

  introIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  introContent: {
    flex: 1,
    marginLeft: 12,
  },

  introTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },

  introText: {
    marginTop: 5,
    fontSize: 11,
    lineHeight: 17,
    color: "#64748B",
  },

  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },

  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  statNumber: {
    marginTop: 9,
    fontSize: 21,
    fontWeight: "900",
    color: "#0F172A",
  },

  statLabel: {
    marginTop: 3,
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },

  addServiceButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    marginBottom: 24,
  },

  addIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },

  addTextContainer: {
    flex: 1,
    marginLeft: 11,
  },

  addTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },

  addSubtitle: {
    marginTop: 4,
    fontSize: 10,
    color: "#64748B",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
  },

  sectionSubtitle: {
    marginTop: 4,
    fontSize: 11,
    color: "#64748B",
  },

  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: "#F0FDF4",
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22C55E",
    marginRight: 5,
  },

  activeBadgeText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#15803D",
  },

  serviceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  serviceCardInactive: {
    opacity: 0.72,
  },

  serviceTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  serviceMain: {
    flex: 1,
    marginLeft: 11,
  },

  serviceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  serviceName: {
    flex: 1,
    fontSize: 14,
    fontWeight: "900",
    color: "#0F172A",
  },

  serviceCategory: {
    marginTop: 4,
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
  },

  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 7,
  },

  activeStatus: {
    backgroundColor: "#DCFCE7",
  },

  inactiveStatus: {
    backgroundColor: "#F1F5F9",
  },

  statusText: {
    fontSize: 8,
    fontWeight: "900",
  },

  activeStatusText: {
    color: "#15803D",
  },

  inactiveStatusText: {
    color: "#64748B",
  },

  serviceDescription: {
    marginTop: 14,
    fontSize: 11,
    lineHeight: 17,
    color: "#64748B",
  },

  serviceInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    gap: 20,
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
  },

  infoText: {
    marginLeft: 5,
    fontSize: 11,
    color: "#475569",
    fontWeight: "600",
  },

  cardDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 14,
  },

  serviceActions: {
    gap: 13,
  },

  visibilityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  visibilityTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
  },

  visibilitySubtitle: {
    marginTop: 3,
    fontSize: 9,
    color: "#94A3B8",
  },

  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },

  editButton: {
    flex: 1,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  editButtonText: {
    marginLeft: 5,
    fontSize: 11,
    fontWeight: "800",
    color: "#2563EB",
  },

  deleteButton: {
    width: 44,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#FEF2F2",
    justifyContent: "center",
    alignItems: "center",
  },

  tipCard: {
    flexDirection: "row",
    padding: 15,
    borderRadius: 18,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FEF3C7",
    marginTop: 4,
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
    fontSize: 10,
    lineHeight: 16,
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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },

  modalContainer: {
    maxHeight: "92%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
  },

  modalSubtitle: {
    marginTop: 4,
    fontSize: 11,
    color: "#64748B",
  },

  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  inputContainer: {
    marginBottom: 15,
  },

  inputLabel: {
    marginBottom: 7,
    fontSize: 11,
    fontWeight: "800",
    color: "#334155",
  },

  inputWrapper: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 13,
  },

  multilineWrapper: {
    minHeight: 92,
    alignItems: "flex-start",
    paddingTop: 13,
  },

  inputIcon: {
    marginRight: 9,
  },

  input: {
    flex: 1,
    fontSize: 12,
    color: "#0F172A",
    paddingVertical: 0,
  },

  multilineInput: {
    minHeight: 65,
    paddingTop: 0,
  },

  inputRow: {
    flexDirection: "row",
    gap: 10,
  },

  halfInput: {
    flex: 1,
  },

  saveButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: "#2563EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  saveButtonText: {
    marginLeft: 7,
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  cancelButton: {
    height: 48,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 9,
  },

  cancelButtonText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#475569",
  },
});
