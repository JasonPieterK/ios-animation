import React, { useState } from "react";
import { Button, Text, View } from "react-native";
import { FloatingSheetScaled } from "../../src/components/01-floating-sheet-scaled/FloatingSheetScaled";

export default function Demo() {
  const [visible, setVisible] = useState(false);
  const close = () => setVisible(false);
  return (
    <FloatingSheetScaled
      visible={visible}
      onRequestClose={close}
      behindColor="#000"
      sheetColor="#f6f5f3"
      sheet={<View style={{ padding: 24, gap: 12 }}><Text style={{ fontSize: 20 }}>Settings</Text><Button title="Close" onPress={close} /></View>}
    >
      <View style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", padding: 24 }}>
        <Button title="Open sheet" onPress={() => setVisible(true)} />
      </View>
    </FloatingSheetScaled>
  );
}
