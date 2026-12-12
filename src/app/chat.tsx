import React, { useState } from "react";
import {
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
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

type Message = {
  id: string;
  text: string;
  time: string;
  sender: "me" | "provider";
};

const BLUE = "#2563EB";
const LIGHT_BLUE = "#EFF6FF";
const BG = "#F8FAFC";
const TEXT = "#0F172A";
const MUTED = "#64748B";
const BORDER = "#E2E8F0";
const GREEN = "#16A34A";

export default function Chat() {
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! Your booking has been confirmed.",
      time: "10:02 AM",
      sender: "provider",
    },
    {
      id: "2",
      text: "Great, thank you! What time will you arrive?",
      time: "10:04 AM",
      sender: "me",
    },
    {
      id: "3",
      text: "I'm on my way now. I should arrive in about 12 minutes.",
      time: "10:05 AM",
      sender: "provider",
    },
  ]);

  const sendMessage = () => {
    const trimmed = message.trim();

    if (!trimmed) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: trimmed,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      sender: "me",
    };

    setMessages((current) => [...current, newMessage]);
    setMessage("");

    // Demo provider response
    setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-reply`,
          text: "Thanks for your message. I'll keep you updated.",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          sender: "provider",
        },
      ]);
    }, 900);
  };

  const sendQuickMessage = (text: string) => {
    setMessage(text);
  };

  const handleCall = () => {
    Alert.alert(
      "Call Samuel",
      "Phone calling will be connected when the backend is added.",
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={23} color={TEXT} />
          </Pressable>

          <View style={styles.providerHeader}>
            <View style={styles.headerAvatar}>
              <Ionicons name="person" size={21} color={BLUE} />

              <View style={styles.onlineDot} />
            </View>

            <View style={styles.headerInfo}>
              <View style={styles.headerNameRow}>
                <Text style={styles.headerName}>Samuel Tech</Text>

                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark" size={9} color="#FFFFFF" />
                </View>
              </View>

              <View style={styles.onlineRow}>
                <View style={styles.smallOnlineDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.callButton} onPress={handleCall}>
            <Ionicons name="call-outline" size={21} color={BLUE} />
          </Pressable>
        </View>

        {/* Booking context */}
        <View style={styles.bookingBanner}>
          <View style={styles.bookingIcon}>
            <Ionicons name="construct-outline" size={19} color={BLUE} />
          </View>

          <View style={styles.bookingInfo}>
            <Text style={styles.bookingLabel}>CURRENT BOOKING</Text>
            <Text style={styles.bookingService}>Computer Repair</Text>
          </View>

          <Pressable
            onPress={() => router.push("/booking-details")}
            style={styles.viewButton}
          >
            <Text style={styles.viewButtonText}>View</Text>
          </Pressable>
        </View>

        {/* Chat */}
        <ScrollView
          style={styles.chat}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.todayDivider}>
            <View style={styles.dividerLine} />
            <Text style={styles.todayText}>TODAY</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.securityNotice}>
            <Ionicons name="shield-checkmark-outline" size={16} color={GREEN} />

            <Text style={styles.securityText}>
              Your conversation is protected by ServiHub.
            </Text>
          </View>

          {messages.map((item) => {
            const isMe = item.sender === "me";

            return (
              <View
                key={item.id}
                style={[styles.messageRow, isMe && styles.myMessageRow]}
              >
                {!isMe && (
                  <View style={styles.messageAvatar}>
                    <Ionicons name="person" size={15} color={BLUE} />
                  </View>
                )}

                <View
                  style={[
                    styles.messageWrapper,
                    isMe && styles.myMessageWrapper,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      isMe ? styles.myBubble : styles.providerBubble,
                    ]}
                  >
                    <Text
                      style={[styles.messageText, isMe && styles.myMessageText]}
                    >
                      {item.text}
                    </Text>
                  </View>

                  <Text
                    style={[styles.messageTime, isMe && styles.myMessageTime]}
                  >
                    {item.time}
                    {isMe ? "  ✓✓" : ""}
                  </Text>
                </View>
              </View>
            );
          })}

          <View style={styles.quickSection}>
            <Text style={styles.quickTitle}>Quick messages</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickScroll}
            >
              {[
                "I'm waiting for you.",
                "How long will it take?",
                "I'm at the location.",
                "Thank you!",
              ].map((text) => (
                <Pressable
                  key={text}
                  style={styles.quickChip}
                  onPress={() => sendQuickMessage(text)}
                >
                  <Text style={styles.quickText}>{text}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </ScrollView>

        {/* Input */}
        <View style={styles.inputArea}>
          <Pressable
            style={styles.attachmentButton}
            onPress={() =>
              Alert.alert(
                "Attachments",
                "Photo and file attachments will be connected later.",
              )
            }
          >
            <Ionicons name="add" size={23} color={MUTED} />
          </Pressable>

          <View style={styles.inputContainer}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Write a message..."
              placeholderTextColor="#94A3B8"
              style={styles.input}
              multiline
              maxLength={500}
            />

            <Pressable
              style={styles.emojiButton}
              onPress={() => setMessage((current) => `${current} 😊`)}
            >
              <Ionicons name="happy-outline" size={21} color={MUTED} />
            </Pressable>
          </View>

          <Pressable
            style={[
              styles.sendButton,
              !message.trim() && styles.sendButtonDisabled,
            ]}
            onPress={sendMessage}
            disabled={!message.trim()}
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  container: {
    flex: 1,
    backgroundColor: BG,
  },

  header: {
    height: 70,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },

  providerHeader: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 10,
  },

  headerAvatar: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  onlineDot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: GREEN,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  headerInfo: {
    marginLeft: 10,
  },

  headerNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  headerName: {
    fontSize: 15,
    fontWeight: "800",
    color: TEXT,
  },

  verifiedBadge: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  onlineRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
    gap: 5,
  },

  smallOnlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: GREEN,
  },

  onlineText: {
    fontSize: 10,
    color: GREEN,
    fontWeight: "700",
  },

  callButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  bookingBanner: {
    marginHorizontal: 15,
    marginTop: 12,
    padding: 11,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: "row",
    alignItems: "center",
  },

  bookingIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  bookingInfo: {
    flex: 1,
    marginLeft: 10,
  },

  bookingLabel: {
    fontSize: 8,
    fontWeight: "900",
    color: MUTED,
    letterSpacing: 0.7,
  },

  bookingService: {
    fontSize: 12,
    fontWeight: "800",
    color: TEXT,
    marginTop: 3,
  },

  viewButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: LIGHT_BLUE,
  },

  viewButtonText: {
    fontSize: 11,
    fontWeight: "800",
    color: BLUE,
  },

  chat: {
    flex: 1,
  },

  chatContent: {
    paddingHorizontal: 15,
    paddingTop: 18,
    paddingBottom: 15,
  },

  todayDivider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: BORDER,
  },

  todayText: {
    marginHorizontal: 10,
    fontSize: 9,
    color: MUTED,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  securityNotice: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0FDF4",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 20,
  },

  securityText: {
    fontSize: 9,
    color: GREEN,
    fontWeight: "600",
  },

  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 15,
    maxWidth: "90%",
  },

  myMessageRow: {
    alignSelf: "flex-end",
    justifyContent: "flex-end",
  },

  messageAvatar: {
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: LIGHT_BLUE,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 7,
  },

  messageWrapper: {
    alignItems: "flex-start",
  },

  myMessageWrapper: {
    alignItems: "flex-end",
  },

  messageBubble: {
    maxWidth: 285,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 17,
  },

  providerBubble: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderBottomLeftRadius: 5,
  },

  myBubble: {
    backgroundColor: BLUE,
    borderBottomRightRadius: 5,
  },

  messageText: {
    fontSize: 13,
    lineHeight: 19,
    color: TEXT,
  },

  myMessageText: {
    color: "#FFFFFF",
  },

  messageTime: {
    fontSize: 9,
    color: "#94A3B8",
    marginTop: 4,
    marginHorizontal: 3,
  },

  myMessageTime: {
    textAlign: "right",
  },

  quickSection: {
    marginTop: 8,
  },

  quickTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: MUTED,
    marginBottom: 9,
  },

  quickScroll: {
    paddingRight: 10,
    gap: 8,
  },

  quickChip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },

  quickText: {
    fontSize: 10,
    color: TEXT,
    fontWeight: "600",
  },

  inputArea: {
    minHeight: 72,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: BORDER,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },

  attachmentButton: {
    width: 42,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
  },

  inputContainer: {
    flex: 1,
    minHeight: 46,
    maxHeight: 105,
    borderRadius: 15,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    paddingHorizontal: 13,
    paddingVertical: 12,
    paddingRight: 5,
    color: TEXT,
    fontSize: 13,
  },

  emojiButton: {
    width: 40,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },

  sendButtonDisabled: {
    backgroundColor: "#CBD5E1",
  },
});
