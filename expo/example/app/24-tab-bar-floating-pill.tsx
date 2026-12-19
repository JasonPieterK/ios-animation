import { useState } from "react";
import { Text, View, ScrollView, useWindowDimensions } from "react-native";
import { TabBarFloatingPill } from "../../src/components/24-tab-bar-floating-pill/TabBarFloatingPill";

const labels = ["Home", "Search", "Library", "Radio"];

export default function Screen() {
  const { width } = useWindowDimensions();
  const [sel, setSel] = useState(0);
  return (
    <View style={{ flex: 1, backgroundColor: "#111" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 70, paddingBottom: 140, gap: 12 }}>
        {Array.from({ length: 14 }, (_, i) => (
          <View key={i} style={{ height: 64, borderRadius: 14, backgroundColor: "#1f1f22" }} />
        ))}
      </ScrollView>
      <TabBarFloatingPill
        width={width}
        count={labels.length}
        selected={sel}
        onSelect={setSel}
        renderTab={(i, active) => (
          <View style={{ alignItems: "center", gap: 3 }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: active ? "#e6b450" : "#b8b8bc" }} />
            <Text style={{ fontSize: 11, color: active ? "#e6b450" : "#b8b8bc" }}>{labels[i]}</Text>
          </View>
        )}
      />
    </View>
  );
}
