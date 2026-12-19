import { useState } from "react";
import { View } from "react-native";
import { TabBarAnimatedIcons } from "../../src/components/27-tab-bar-animated-icons/TabBarAnimatedIcons";

const labels = ["Plants", "Water", "Schedule", "Profile"];

export default function Screen() {
  const [sel, setSel] = useState(0);
  return (
    <View style={{ flex: 1, backgroundColor: "#eef0e6" }}>
      <TabBarAnimatedIcons labels={labels} selected={sel} onSelect={setSel} />
    </View>
  );
}
