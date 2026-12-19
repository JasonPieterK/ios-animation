import { useState } from "react";
import { Text, View, useWindowDimensions } from "react-native";
import Animated from "react-native-reanimated";
import { TabBarShrink, useTabBarShrink } from "../../src/components/22-tab-bar-shrink-on-scroll/TabBarShrink";

const labels = ["Explore", "Saved", "Trips", "You"];

export default function Screen() {
  const { width } = useWindowDimensions();
  const [sel, setSel] = useState(0);
  const { progress, onScroll } = useTabBarShrink();
  return (
    <View style={{ flex: 1, backgroundColor: "#fbfaf8" }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 70, paddingBottom: 140, gap: 16 }}>
        {Array.from({ length: 12 }, (_, i) => (
          <View key={i} style={{ height: 200, borderRadius: 20, backgroundColor: "#ebe9e5" }} />
        ))}
      </Animated.ScrollView>
      <TabBarShrink
        progress={progress}
        width={width}
        count={labels.length}
        selected={sel}
        onSelect={setSel}
        renderTab={(i, labelStyle) => (
          <View style={{ alignItems: "center", gap: 3 }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: i === sel ? "#c0532f" : "#333" }} />
            <Animated.Text style={[{ fontSize: 11, color: "#333" }, labelStyle]}>{labels[i]}</Animated.Text>
          </View>
        )}
        renderAction={() => <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#222" }} />}
      />
    </View>
  );
}
