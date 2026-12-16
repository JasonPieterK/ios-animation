import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SidebarReveal } from "../../src/components/06-sidebar-reveal/SidebarReveal";

export default function Screen() {
  const [open, setOpen] = useState(false);
  return (
    <SidebarReveal
      open={open}
      onOpenChange={setOpen}
      sidebar={
        <View style={{ flex: 1, backgroundColor: "#234", padding: 24, paddingTop: 80 }}>
          <Text style={{ color: "#fff", fontSize: 20 }}>Sidebar</Text>
        </View>
      }
    >
      <View style={{ flex: 1, padding: 24, paddingTop: 80 }}>
        <Pressable onPress={() => setOpen(true)}><Text style={{ fontSize: 20 }}>Menu (or swipe right)</Text></Pressable>
      </View>
    </SidebarReveal>
  );
}
