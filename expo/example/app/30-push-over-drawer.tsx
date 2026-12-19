import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { DrawerItem, PushOverDrawer } from "../../src/components/30-push-over-drawer/PushOverDrawer";

const menu = ["Home", "Library", "Downloads", "Queue", "Your shows", "Settings"];

export default function Screen() {
  const [open, setOpen] = useState(false);
  return (
    <PushOverDrawer
      open={open}
      onOpenChange={setOpen}
      drawer={
        <View>
          <DrawerItem index={0}>
            <View style={{ marginBottom: 28 }}>
              <View style={{ width: 63, height: 63, borderRadius: 32, backgroundColor: "#5a5560" }} />
              <Text style={{ color: "#eee", fontSize: 22, marginTop: 10 }}>Profile name</Text>
            </View>
          </DrawerItem>
          {menu.map((t, i) => (
            <DrawerItem key={t} index={i + 1}>
              <Pressable onPress={() => setOpen(false)} style={{ height: 57, flexDirection: "row", alignItems: "center", gap: 14 }}>
                <View style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: "#6d6874" }} />
                <Text style={{ color: "#ddd", fontSize: 18 }}>{t}</Text>
              </Pressable>
            </DrawerItem>
          ))}
        </View>
      }
    >
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 64, gap: 12 }}>
        <Pressable onPress={() => setOpen(true)} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
          <Text>=</Text>
        </Pressable>
        {Array.from({ length: 10 }, (_, i) => (
          <View key={i} style={{ height: 70, borderRadius: 16, backgroundColor: "#ebe9e5" }} />
        ))}
      </ScrollView>
    </PushOverDrawer>
  );
}

