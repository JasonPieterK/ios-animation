import { Text, View } from "react-native";
import { SheetDetents } from "../../src/components/19-sheet-detents/SheetDetents";

export default function Demo() {
  return (
    <SheetDetents
      sheetColor="#f6f5f3"
      page={<View style={{ flex: 1, backgroundColor: "#dde6f0", padding: 24, paddingTop: 80 }}><Text>Page behind</Text></View>}
    >
      <View style={{ padding: 24 }}>
        <Text style={{ fontSize: 17, fontWeight: "600" }}>Drag, fling or tap the grabber</Text>
      </View>
    </SheetDetents>
  );
}
