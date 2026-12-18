import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../supabase";
import { useAuth } from "../AuthContext";
import { colors, formatTime } from "../theme";
import Avatar from "../components/Avatar";

export default function HomeScreen({ navigation }) {
  const me = useAuth();
  const [tab, setTab] = useState("chats");
  const [people, setPeople] = useState([]);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const load = useCallback(async () => {
    const [p, m] = await Promise.all([
      supabase.from("profiles").select("id, name, email").neq("id", me.id).order("name"),
      supabase
        .from("messages")
        .select("id, sender_id, receiver_id, body, created_at")
        .order("created_at", { ascending: false })
        .limit(500),
    ]);
    if (p.data) setPeople(p.data);
    if (m.data) setMessages(m.data);
  }, [me.id]);

  useEffect(() => {
    load();
    const channel = supabase
      .channel("home-" + me.id)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const msg = payload.new;
        if (msg.sender_id !== me.id && msg.receiver_id !== me.id) return;
        setMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [msg, ...prev]));
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "profiles" }, (payload) => {
        const p = payload.new;
        if (p.id === me.id) return;
        setPeople((prev) => (prev.some((x) => x.id === p.id) ? prev : [...prev, p]));
      })
      .subscribe();
    const unsub = navigation.addListener("focus", load);
    return () => {
      supabase.removeChannel(channel);
      unsub();
    };
  }, [load]);

  const names = useMemo(() => {
    const map = {};
    people.forEach((p) => (map[p.id] = p.name));
    return map;
  }, [people]);

  const conversations = useMemo(() => {
    const seen = {};
    const list = [];
    for (const m of messages) {
      const other = m.sender_id === me.id ? m.receiver_id : m.sender_id;
      if (seen[other]) continue;
      seen[other] = true;
      list.push({ otherId: other, name: names[other] || "User", last: m, mine: m.sender_id === me.id });
    }
    return list;
  }, [messages, names]);

  const s = search.toLowerCase();
  const filteredConvos = conversations.filter((c) => c.name.toLowerCase().includes(s));
  const filteredPeople = people.filter((p) => (p.name || "").toLowerCase().includes(s));

  function openChat(otherId, name) {
    navigation.navigate("Chat", { otherId, otherName: name });
  }

  const myName = me.user_metadata?.name || me.email;
  const title = tab === "chats" ? "GreenChat" : tab === "people" ? "People" : "Profile";

  return (
    <SafeAreaView style={styles.wrap} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {tab !== "profile" && (
          <View style={{ flexDirection: "row", gap: 18 }}>
            <TouchableOpacity onPress={() => { setShowSearch(!showSearch); setSearch(""); }}>
              <Ionicons name="search" size={24} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTab("people")}>
              <Ionicons name="add" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {showSearch && tab !== "profile" && (
        <TextInput
          style={styles.search} placeholder="Search" placeholderTextColor={colors.muted}
          value={search} onChangeText={setSearch} autoFocus
        />
      )}

      <View style={{ flex: 1 }}>
        {tab === "chats" && (
          <FlatList
            data={filteredConvos}
            keyExtractor={(c) => c.otherId}
            ListEmptyComponent={
              <Text style={styles.empty}>No chats yet. Tap + to start one.</Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.row} onPress={() => openChat(item.otherId, item.name)}>
                <Avatar name={item.name} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.last} numberOfLines={1}>
                    {item.mine ? "You: " : ""}{item.last.body}
                  </Text>
                </View>
                <Text style={styles.time}>{formatTime(item.last.created_at)}</Text>
              </TouchableOpacity>
            )}
          />
        )}

        {tab === "people" && (
          <FlatList
            data={filteredPeople}
            keyExtractor={(u) => u.id}
            ListEmptyComponent={
              <Text style={styles.empty}>No other users yet. Ask a friend to sign up.</Text>
            }
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.row} onPress={() => openChat(item.id, item.name)}>
                <Avatar name={item.name} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.last}>{item.email}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}

        {tab === "profile" && (
          <View style={{ alignItems: "center", paddingTop: 40 }}>
            <Avatar name={myName || "?"} size={96} />
            <Text style={[styles.name, { fontSize: 22, marginTop: 14 }]}>{myName}</Text>
            <Text style={styles.last}>{me.email}</Text>
            <TouchableOpacity style={styles.logout} onPress={() => supabase.auth.signOut()}>
              <Text style={{ color: colors.red, fontWeight: "700", fontSize: 16 }}>Sign out</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.bar}>
        {[
          ["chats", "chatbubble", "Chats"],
          ["people", "people", "People"],
          ["profile", "person", "Profile"],
        ].map(([key, icon, label]) => {
          const active = tab === key;
          return (
            <TouchableOpacity key={key} style={styles.tabItem} onPress={() => setTab(key)}>
              <View style={[styles.pill, active && { backgroundColor: colors.greenDark }]}>
                <Ionicons name={icon} size={22} color={active ? colors.green : colors.muted} />
              </View>
              <Text style={{ color: active ? colors.green : colors.muted, fontSize: 12, fontWeight: "600" }}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, paddingVertical: 12,
  },
  title: { color: colors.green, fontSize: 30, fontWeight: "800" },
  search: {
    backgroundColor: colors.card, color: colors.text, marginHorizontal: 16,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 8,
  },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12 },
  name: { color: colors.text, fontSize: 17, fontWeight: "700" },
  last: { color: colors.muted, fontSize: 14, marginTop: 2 },
  time: { color: colors.muted, fontSize: 12 },
  empty: { color: colors.muted, textAlign: "center", marginTop: 60, paddingHorizontal: 30 },
  logout: {
    marginTop: 40, backgroundColor: colors.card, paddingVertical: 14,
    paddingHorizontal: 40, borderRadius: 14,
  },
  bar: {
    flexDirection: "row", justifyContent: "space-around", backgroundColor: colors.card,
    paddingVertical: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.card2,
  },
  tabItem: { alignItems: "center", gap: 2 },
  pill: { paddingHorizontal: 22, paddingVertical: 5, borderRadius: 16 },
});
