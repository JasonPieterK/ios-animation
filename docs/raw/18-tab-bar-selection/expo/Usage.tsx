import { useState } from "react";
import { Text, View } from "react-native";
import { TabBarSelection } from "../../src/components/18-tab-bar-selection/TabBarSelection";

const labels = ["Home", "Search", "Library", "Profile"];

export default function Screen() {
  const [sel, setSel] = useState(0);
  return (
    <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "#fafafa" }}>
      <TabBarSelection
        count={labels.length}
        selected={sel}
        onSelect={setSel}
        backgroundColor="#f6f5f3"
        renderTab={(i) => (
          <View style={{ alignItems: "center" }}>
            <View style={{ width: 25, height: 25, borderRadius: 7, backgroundColor: "#222" }} />
            <Text style={{ fontSize: 10, color: "#222" }}>{labels[i]}</Text>
          </View>
        )}
      />
    </View>
  );
}
