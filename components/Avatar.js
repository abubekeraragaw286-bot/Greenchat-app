import React from "react";
import { View, Text } from "react-native";
import { colors, ringFor } from "../theme";

export default function Avatar({ name = "?", size = 52 }) {
  const ring = ringFor(name);
  const inner = size - 8;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: ring,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: inner,
          height: inner,
          borderRadius: inner / 2,
          backgroundColor: colors.card2,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: colors.text, fontWeight: "700", fontSize: size * 0.36 }}>
          {(name[0] || "?").toUpperCase()}
        </Text>
      </View>
    </View>
  );
}
