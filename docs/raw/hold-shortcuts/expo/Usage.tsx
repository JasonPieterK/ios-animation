import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { TabBarHoldShortcuts } from "../../src/components/28-tab-bar-hold-for-shortcuts/TabBarHoldShortcuts";

const labels = ["Home", "Rooms", "Scenes", "Climate"];
const scenes = [
  { title: "Good morning", subtitle: "Blinds up" },
  { title: "Movie night", subtitle: "Dim lights" },
  { title: "Leaving home", subtitle: "Lock doors" },
  { title: "Goodnight", subtitle: "Everything off" },
];

export default function Screen() {
  const { width } = useWindowDimensions();
  const [sel, setSel] = useState(0);
  return (
    <View style={{ flex: 1, backgroundColor: "#fbfaf8" }}>
      <TabBarHoldShortcuts
        width={width}
        count={labels.length}
        selected={sel}
        onSelect={setSel}
        shortcuts={(tab) => (tab === 2 ? scenes : [])}
        onShortcut={() => {}}
        renderTab={(i, active) => (
          <View style={{ alignItems: "center", gap: 3 }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: active ? "#222" : "#999" }} />
            <Text style={{ fontSize: 11, color: active ? "#222" : "#888" }}>{labels[i]}</Text>
          </View>
        )}
      >
        <View style={{ flex: 1, padding: 16, paddingTop: 70, gap: 16 }}>
          {Array.from({ length: 4 }, (_, i) => (
            <View key={i} style={{ height: 150, borderRadius: 20, backgroundColor: "#ebe9e5" }} />
          ))}
        </View>
      </TabBarHoldShortcuts>
    </View>
  );
}
