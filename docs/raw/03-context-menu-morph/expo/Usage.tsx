import { useState } from "react";
import { Button, Pressable, Text, View } from "react-native";
import { ContextMenuMorph } from "../../src/components/03-context-menu-morph/ContextMenuMorph";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: "#eee" }}>
      <View style={{ position: "absolute", top: 8, right: 16 }}>
        <Button title="..." onPress={() => setOpen(true)} />
      </View>
      <ContextMenuMorph visible={open} onRequestClose={() => setOpen(false)} surfaceColor="rgba(255,255,255,0.95)">
        {["Pin", "Rename", "Share", "Archive"].map((l) => (
          <Pressable key={l} onPress={() => setOpen(false)} style={{ height: values45, justifyContent: "center", paddingHorizontal: 16 }}>
            <Text style={{ fontSize: 16 }}>{l}</Text>
          </Pressable>
        ))}
      </ContextMenuMorph>
    </View>
  );
}
const values45 = 45;
