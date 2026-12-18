import React, { useEffect, useRef, useState } from "react";
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../supabase";
import { useAuth } from "../AuthContext";
import { colors, formatTime } from "../theme";
import Avatar from "../components/Avatar";

export default function ChatScreen({ route, navigation }) {
  const { otherId, otherName } = route.params;
  const me = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    let active = true;
    supabase
      .from("messages")
      .select("id, sender_id, receiver_id, body, created_at")
      .or(
        `and(sender_id.eq.${me.id},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${me.id})`
      )
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (active && data) setMessages(data);
      });

    const channel = supabase
      .channel(`chat-${me.id}-${otherId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const m = payload.new;
        const inThisChat =
          (m.sender_id === me.id && m.receiver_id === otherId) ||
          (m.sender_id === otherId && m.receiver_id === me.id);
        if (!inThisChat) return;
        setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [otherId, me.id]);

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  }, [messages.length]);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setText("");
    const { data, error } = await supabase
      .from("messages")
      .insert({ sender_id: me.id, receiver_id: otherId, body })
      .select()
      .single();
    if (error) {
      setText(body);
      Alert.alert("Could not send", error.message);
      return;
    }
    setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
  }

  return (
    <SafeAreaView style={styles.wrap} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={28} color={colors.green} />
        </TouchableOpacity>
        <Avatar name={otherName} size={40} />
        <Text style={styles.title}>{otherName}</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => String(m.id)}
          contentContainerStyle={{ padding: 14, gap: 8 }}
          renderItem={({ item }) => {
            const mine = item.sender_id === me.id;
            return (
              <View
                style={[
                  styles.bubble,
                  mine
                    ? { alignSelf: "flex-end", backgroundColor: colors.bubbleOut, borderBottomRightRadius: 4 }
                    : { alignSelf: "flex-start", backgroundColor: colors.bubbleIn, borderBottomLeftRadius: 4 },
                ]}
              >
                <Text style={{ color: mine ? "#000" : colors.text, fontSize: 16 }}>{item.body}</Text>
                <Text style={{ color: mine ? "#0A5A1C" : colors.muted, fontSize: 11, alignSelf: "flex-end", marginTop: 3 }}>
                  {formatTime(item.created_at)}
                </Text>
              </View>
            );
          }}
        />

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Message"
            placeholderTextColor={colors.muted}
            value={text}
            onChangeText={setText}
            multiline
          />
          <TouchableOpacity style={styles.send} onPress={send}>
            <Ionicons name="send" size={20} color="#000" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12,
    paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.card2,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: "700" },
  bubble: { maxWidth: "80%", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 },
  inputBar: { flexDirection: "row", alignItems: "flex-end", padding: 10, gap: 8 },
  input: {
    flex: 1, backgroundColor: colors.card, color: colors.text, borderRadius: 22,
    paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, maxHeight: 120,
  },
  send: {
    backgroundColor: colors.green, width: 44, height: 44, borderRadius: 22,
    alignItems: "center", justifyContent: "center",
  },
});
