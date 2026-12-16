import React, { useState } from "react";
import { Button, Text, View } from "react-native";
import { FloatingSheetInset } from "../../src/components/02-floating-sheet-inset/FloatingSheetInset";

export default function Demo() {
  const [visible, setVisible] = useState(false);
  const close = () => setVisible(false);
  return (
    <FloatingSheetInset
      visible={visible}
      onRequestClose={close}
      sheetColor="#f6f5f3"
      sheet={<View style={{ padding: 24, gap: 12 }}><Text style={{ fontSize: 20 }}>Usage</Text><Button title="Close" onPress={close} /></View>}
    >
      <View style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", padding: 24 }}>
        <Button title="Open panel" onPress={() => setVisible(true)} />
      </View>
    </FloatingSheetInset>
  );
}
