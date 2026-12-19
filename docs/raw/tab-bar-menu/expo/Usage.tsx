import { Text, View, ScrollView, useWindowDimensions } from "react-native";
import { TabBarGrowsIntoMenu, useTabBarGrowsIntoMenu } from "../../src/components/25-tab-bar-grows-into-menu/TabBarGrowsIntoMenu";

const items = ["New list", "Scan a receipt", "Add a recipe", "Plan next week"];

export default function Screen() {
  const { width } = useWindowDimensions();
  const m = useTabBarGrowsIntoMenu(items.length);
  return (
    <View style={{ flex: 1, backgroundColor: "#f4f1ea" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 70, paddingBottom: 140, gap: 12 }}>
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} style={{ height: 90, borderRadius: 16, backgroundColor: "#fff" }} />
        ))}
      </ScrollView>
      <TabBarGrowsIntoMenu
        progress={m.progress}
        rows={m.rows}
        isOpen={m.isOpen}
        onToggle={m.toggle}
        onClose={m.close}
        width={width}
        renderTabs={() => [0, 1, 2, 3].map((i) => <View key={i} style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: "#fff" }} />)}
        renderRow={(i) => (
          <>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.12)" }} />
            <Text style={{ color: "#fff", fontSize: 15 }}>{items[i]}</Text>
          </>
        )}
        onRow={() => m.close()}
      />
    </View>
  );
}
