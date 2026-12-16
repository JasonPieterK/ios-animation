import { useState } from "react";
import { Button, Text, View } from "react-native";
import { DockedSheet } from "../../src/components/04-docked-sheet-full-height/DockedSheet";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: "#eee", alignItems: "center", justifyContent: "flex-start", paddingTop: 80 }}>
      <Button title="Open sheet" onPress={() => setOpen(true)} />
      <DockedSheet visible={open} onRequestClose={() => setOpen(false)} sheetColor="#f6f5f3">
        <View style={{ padding: 24 }}>
          <Text style={{ fontSize: 17, fontWeight: "600", textAlign: "center" }}>Activity</Text>
          <Button title="Close" onPress={() => setOpen(false)} />
        </View>
      </DockedSheet>
    </View>
  );
}
