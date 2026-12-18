import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SwipeBackAnywhere } from "../../src/components/23-swipe-back-anywhere/SwipeBackAnywhere";

const items = Array.from({ length: 12 }, (_, i) => `Lesson ${i + 1}`);

export default function Screen() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <SwipeBackAnywhere
        open={open}
        onBack={() => setOpen(false)}
        detailColor="#fff"
        root={
          <ScrollView style={{ flex: 1, backgroundColor: "#eef" }} contentContainerStyle={{ padding: 24, paddingTop: 80, gap: 12 }}>
            {items.map((t) => (
              <Pressable key={t} onPress={() => setOpen(true)} style={{ padding: 16, borderRadius: 14, backgroundColor: "#fff" }}>
                <Text style={{ fontSize: 17 }}>{t}</Text>
              </Pressable>
            ))}
          </ScrollView>
        }
        detail={
          <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 80, gap: 12 }}>
            <Pressable onPress={() => setOpen(false)}><Text style={{ fontSize: 20 }}>Back (or swipe right anywhere)</Text></Pressable>
            {items.map((t) => (
              <View key={t} style={{ height: 56, borderRadius: 12, backgroundColor: "#ebe9e5" }} />
            ))}
          </ScrollView>
        }
      />
      {/* Fixed bottom bar lives outside, so it does not move. */}
      <View style={{ position: "absolute", left: 16, right: 16, bottom: 28, height: 56, borderRadius: 28, backgroundColor: "#fffd" }} pointerEvents="none" />
    </View>
  );
}
