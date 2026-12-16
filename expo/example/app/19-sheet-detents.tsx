import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { Text, View } from "react-native";
import { SheetDetents } from "../../src/components/19-sheet-detents/SheetDetents";

export default function Demo() {
  return (
    <SheetDetents
      sheetColor="#f6f5f3"
      page={<View style={{ flex: 1, backgroundColor: "#dde6f0", padding: 24, paddingTop: 80 }}><Text>Page behind</Text></View>}
    >
      {(inset) => <Body inset={inset} />}
    </SheetDetents>
  );
}

// Render prop: the scrollable pads its bottom by the clipped area so the last row stays visible at medium.
function Body({ inset }: { inset: import("react-native-reanimated").SharedValue<number> }) {
  const pad = useAnimatedStyle(() => ({ paddingBottom: inset.value }));
  return (
    <Animated.ScrollView contentContainerStyle={{ padding: 24 }}>
      <Text style={{ fontSize: 17, fontWeight: "600" }}>Drag, fling or tap the grabber</Text>
      {Array.from({ length: 20 }, (_, i) => <Text key={i} style={{ paddingVertical: 8 }}>Row {i + 1}</Text>)}
      <Animated.View style={pad} />
    </Animated.ScrollView>
  );
}
