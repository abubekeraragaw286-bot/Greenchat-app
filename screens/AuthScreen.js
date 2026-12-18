import React, { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from "react-native";
import { supabase } from "../supabase";
import { colors } from "../theme";

export default function AuthScreen() {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || password.length < 6 || (mode === "signup" && !name.trim())) {
      Alert.alert("Check your details", "Enter name (sign up), email and a password of 6+ characters.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim() } },
        });
        if (error) throw error;
        if (!data.session) {
          Alert.alert("Confirm your email", "We sent you a confirmation link. Open it, then sign in.");
          setMode("signin");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.wrap}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.logo}>GreenChat</Text>
      <Text style={styles.sub}>
        {mode === "signin" ? "Welcome back" : "Create your account"}
      </Text>

      {mode === "signup" && (
        <TextInput
          style={styles.input} placeholder="Name" placeholderTextColor={colors.muted}
          value={name} onChangeText={setName}
        />
      )}
      <TextInput
        style={styles.input} placeholder="Email" placeholderTextColor={colors.muted}
        autoCapitalize="none" keyboardType="email-address"
        value={email} onChangeText={setEmail}
      />
      <TextInput
        style={styles.input} placeholder="Password" placeholderTextColor={colors.muted}
        secureTextEntry value={password} onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.btn} onPress={submit} disabled={busy}>
        {busy ? (
          <ActivityIndicator color="#000" />
        ) : (
          <Text style={styles.btnText}>{mode === "signin" ? "Sign in" : "Sign up"}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setMode(mode === "signin" ? "signup" : "signin")}>
        <Text style={styles.switch}>
          {mode === "signin" ? "No account? Sign up" : "Have an account? Sign in"}
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, padding: 24, justifyContent: "center" },
  logo: { color: colors.green, fontSize: 38, fontWeight: "800", marginBottom: 4 },
  sub: { color: colors.muted, fontSize: 16, marginBottom: 28 },
  input: {
    backgroundColor: colors.card, color: colors.text, borderRadius: 14,
    paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, marginBottom: 12,
  },
  btn: {
    backgroundColor: colors.green, borderRadius: 14, paddingVertical: 15,
    alignItems: "center", marginTop: 6,
  },
  btnText: { color: "#000", fontWeight: "800", fontSize: 16 },
  switch: { color: colors.green, textAlign: "center", marginTop: 20, fontSize: 15 },
});
