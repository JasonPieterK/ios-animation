import { Text, View } from "react-native";
import { LargeTitleCollapse } from "../../src/components/12-large-title-collapse/LargeTitleCollapse";

export default function Demo() {
  return (
    <View style={{ flex: 1, backgroundColor: "#fff", paddingTop: 48 }}>
      <LargeTitleCollapse
        barColor="rgba(255,255,255,0.9)"
        hairlineColor="rgba(0,0,0,0.2)"
        largeTitle={<Text style={{ fontSize: 34, fontWeight: "700" }}>Settings</Text>}
        inlineTitle={<Text style={{ fontSize: 17, fontWeight: "600" }}>Settings</Text>}
      >
        {Array.from({ length: 40 }, (_, i) => (
          <Text key={i} style={{ padding: 16, fontSize: 16 }}>Row {i}</Text>
        ))}
      </LargeTitleCollapse>
    </View>
  );
}
