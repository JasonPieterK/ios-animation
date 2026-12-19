import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "../../src/components/16-action-sheet/ActionSheet";

const Row = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={{ height: 57, alignItems: "center", justifyContent: "center", borderTopWidth: 0.5, borderColor: "#ccc" }}>
    <Text style={{ fontSize: 20, color: "#2b6cb0" }}>{label}</Text>
  </Pressable>
);

export default function Screen() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#eee" }}>
      <Pressable onPress={() => setOpen(true)}><Text style={{ fontSize: 18 }}>Show action sheet</Text></Pressable>
      <ActionSheet visible={open} onRequestClose={close} groupColor="#f2f2f2" cancel={<Row label="Cancel" onPress={close} />}>
        <Row label="Copy" onPress={close} />
        <Row label="Share" onPress={close} />
        <Row label="Delete" onPress={close} />
      </ActionSheet>
    </View>
  );
}
