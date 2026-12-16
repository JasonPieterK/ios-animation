import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { PushNavigation } from "../../src/components/05-push-navigation-slide/PushNavigation";

export default function Screen() {
  const [pushed, setPushed] = useState(false);
  return (
    <PushNavigation
      pushed={pushed}
      onBack={() => setPushed(false)}
      detailColor="#fff"
      root={
        <View style={{ flex: 1, backgroundColor: "#eef", padding: 24, paddingTop: 80 }}>
          <Pressable onPress={() => setPushed(true)}><Text style={{ fontSize: 20 }}>Open detail</Text></Pressable>
        </View>
      }
      detail={
        <View style={{ flex: 1, padding: 24, paddingTop: 80 }}>
          <Pressable onPress={() => setPushed(false)}><Text style={{ fontSize: 20 }}>Back (or swipe from the left edge)</Text></Pressable>
        </View>
      }
    />
  );
}
