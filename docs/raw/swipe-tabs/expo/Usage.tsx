import { View } from "react-native";
import { TabBarSwipeTabs } from "../../src/components/26-tab-bar-swipe-between-tabs/TabBarSwipeTabs";

const labels = ["Beans", "Brew", "Cafes", "Bag"];

export default function Screen() {
  return (
    <View style={{ flex: 1, backgroundColor: "#f4eee6" }}>
      <TabBarSwipeTabs
        labels={labels}
        renderPage={(i) => (
          <View style={{ flex: 1, paddingTop: 110, paddingBottom: 130, gap: 14 }}>
            <View style={{ flex: 1, borderRadius: 24, backgroundColor: ["#d9d3ca", "#cfc8bd", "#dcd6cc", "#d3ccc1"][i] }} />
            <View style={{ height: 52, borderRadius: 26, backgroundColor: "#2a1f18" }} />
          </View>
        )}
        renderIcon={(_, tint) => <View style={{ width: 18, height: 18, borderRadius: 5, backgroundColor: tint }} />}
      />
    </View>
  );
}
