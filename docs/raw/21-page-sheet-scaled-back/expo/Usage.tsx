import React, { useState } from "react";
import { Button, Text, View } from "react-native";
import { PageSheet } from "../../src/components/21-page-sheet-scaled-back/PageSheet";

export default function Demo() {
  const [visible, setVisible] = useState(false);
  const close = () => setVisible(false);
  return (
    <PageSheet
      visible={visible}
      onRequestClose={close}
      behindColor="#000"
      sheetColor="#1c1c1e"
      sheet={<View style={{ padding: 24, gap: 12 }}><Text style={{ fontSize: 22, color: "#fff" }}>Subscriptions</Text><Button title="Close" onPress={close} /></View>}
    >
      <View style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", padding: 24 }}>
        <Button title="Subscriptions" onPress={() => setVisible(true)} />
      </View>
    </PageSheet>
  );
}
