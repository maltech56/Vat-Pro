import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { apiFetch } from "../src/utils/apiFetch";

const QUICK_QUESTIONS = [
  "How do I record a sale?",
  "How do I upload and link an invoice?",
  "How do I prepare a VAT filing draft?",
];

const INITIAL_MESSAGE = {
  role: "assistant",
  text: "Welcome to Maltech VAT Pro Help. Ask me how to use the app, or choose a question below.",
};

export default function SupportChatWidget() {
  const { width, height } = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const scrollRef = useRef(null);

  async function submit(value = question) {
    const submitted = typeof value === "string" ? value.trim() : "";
    if (!submitted || submitted.length > 600 || busy) {
      if (!busy) setError("Enter a question of 1 to 600 characters.");
      return;
    }

    setBusy(true);
    setError("");
    setQuestion("");
    setMessages((current) => [...current, { role: "user", text: submitted }]);

    try {
      const result = await apiFetch("/support-chat/ask", {
        method: "POST",
        body: JSON.stringify({ question: submitted }),
      });
      const answer = result && typeof result.answer === "string"
        ? result.answer.trim()
        : "";
      if (!answer) throw new Error("No help answer was returned.");
      setMessages((current) => [...current, { role: "assistant", text: answer }]);
    } catch (failure) {
      setError(failure?.message || "Help is temporarily unavailable. Please try again later.");
    } finally {
      setBusy(false);
    }
  }

  const panelWidth = Math.min(420, Math.max(280, width - 24));
  const panelHeight = Math.min(650, Math.max(300, height - 48));

  return (
    <>
      <TouchableOpacity
        style={styles.launchButton}
        onPress={() => setVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Open Maltech VAT Pro Help Assistant"
      >
        <Text style={styles.launchLabel}>Ask VAT Pro Assistant</Text>
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <TouchableOpacity
            style={styles.backdrop}
            activeOpacity={1}
            onPress={() => setVisible(false)}
            accessibilityLabel="Close help assistant"
          />
          <View style={[styles.panel, { width: panelWidth, height: panelHeight }]}>
            <View style={styles.header}>
              <View style={styles.headerTextWrap}>
                <Text style={styles.title}>Maltech VAT Pro Assistant</Text>
                <Text style={styles.subtitle}>Application help - beta</Text>
              </View>
              <TouchableOpacity
                onPress={() => setVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close chat"
                style={styles.closeButton}
              >
                <Text style={styles.closeLabel}>Close</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.history}
              contentContainerStyle={styles.historyContent}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
            >
              {messages.map((message, index) => (
                <View
                  key={`${index}-${message.role}`}
                  style={[styles.bubble, message.role === "user" ? styles.userBubble : styles.assistantBubble]}
                >
                  <Text style={message.role === "user" ? styles.userText : styles.assistantText}>
                    {message.text}
                  </Text>
                </View>
              ))}
              {messages.length === 1 && QUICK_QUESTIONS.map((sample) => (
                <TouchableOpacity
                  key={sample}
                  style={styles.sampleButton}
                  disabled={busy}
                  onPress={() => submit(sample)}
                  accessibilityRole="button"
                >
                  <Text style={styles.sampleText}>{sample}</Text>
                </TouchableOpacity>
              ))}
              {busy && (
                <View style={styles.waitRow}>
                  <ActivityIndicator size="small" color="#1D4ED8" />
                  <Text style={styles.waitText}>Preparing a response...</Text>
                </View>
              )}
            </ScrollView>

            {!!error && <Text accessibilityRole="alert" style={styles.errorText}>{error}</Text>}
            <Text style={styles.notice}>
              App guidance only. Do not enter passwords, taxpayer details, invoices or other confidential records. Verify VAT and filing decisions independently.
            </Text>
            <View style={styles.entryRow}>
              <TextInput
                style={styles.textInput}
                placeholder="Ask how to use VAT Pro..."
                placeholderTextColor="#64748B"
                value={question}
                onChangeText={setQuestion}
                maxLength={600}
                multiline
                editable={!busy}
                accessibilityLabel="Question for help assistant"
              />
              <TouchableOpacity
                style={[styles.sendButton, (busy || !question.trim()) && styles.disabledButton]}
                disabled={busy || !question.trim()}
                onPress={() => submit()}
                accessibilityRole="button"
                accessibilityLabel="Send question"
              >
                <Text style={styles.sendText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  launchButton: {
    position: "absolute", bottom: 22, right: 22, zIndex: 999, elevation: 12,
    backgroundColor: "#1D4ED8", paddingHorizontal: 18, paddingVertical: 13,
    borderRadius: 24, shadowColor: "#0F172A", shadowOpacity: 0.17,
    shadowRadius: 10, shadowOffset: { width: 0, height: 4 },
  },
  launchLabel: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(15,23,42,0.53)" },
  panel: {
    backgroundColor: "#FFFFFF", borderRadius: 18, overflow: "hidden",
    shadowColor: "#000000", shadowOpacity: 0.2, shadowRadius: 20,
    elevation: 20,
  },
  header: {
    padding: 16, backgroundColor: "#1D4ED8", flexDirection: "row",
    justifyContent: "space-between", alignItems: "center",
  },
  headerTextWrap: { flex: 1, paddingRight: 8 },
  title: { color: "#FFFFFF", fontSize: 17, fontWeight: "800" },
  subtitle: { color: "#DBEAFE", fontSize: 12, marginTop: 3 },
  closeButton: { padding: 8 },
  closeLabel: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  history: { flex: 1, backgroundColor: "#F8FAFC" },
  historyContent: { padding: 14, paddingBottom: 22 },
  bubble: { borderRadius: 14, padding: 12, marginBottom: 10, maxWidth: "92%" },
  assistantBubble: {
    alignSelf: "flex-start", backgroundColor: "#FFFFFF", borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  userBubble: { alignSelf: "flex-end", backgroundColor: "#1D4ED8" },
  assistantText: { fontSize: 14, color: "#1E293B", lineHeight: 21 },
  userText: { fontSize: 14, color: "#FFFFFF", lineHeight: 21 },
  sampleButton: {
    alignSelf: "flex-start", backgroundColor: "#EFF6FF", borderColor: "#BFDBFE",
    borderWidth: 1, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 9,
    marginBottom: 8,
  },
  sampleText: { color: "#1D4ED8", fontSize: 13, fontWeight: "600" },
  waitRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  waitText: { color: "#64748B", fontSize: 13 },
  errorText: { color: "#B91C1C", paddingHorizontal: 14, paddingTop: 8, fontSize: 12 },
  notice: { color: "#64748B", fontSize: 11, paddingHorizontal: 14, paddingVertical: 8 },
  entryRow: {
    flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12,
    paddingBottom: 14,
  },
  textInput: {
    flex: 1, maxHeight: 88, minHeight: 43, borderColor: "#CBD5E1",
    borderWidth: 1, borderRadius: 12, padding: 10, backgroundColor: "#FFFFFF",
    color: "#0F172A", fontSize: 14,
  },
  sendButton: { backgroundColor: "#1D4ED8", borderRadius: 10, paddingHorizontal: 15, paddingVertical: 12 },
  disabledButton: { opacity: 0.45 },
  sendText: { color: "#FFFFFF", fontWeight: "800" },
});
