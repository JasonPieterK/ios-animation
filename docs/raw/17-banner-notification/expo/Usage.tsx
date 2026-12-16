import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BannerNotification } from "../../src/components/17-banner-notification/BannerNotification";

export default function Demo() {
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#eee" }}>
      <Pressable onPress={() => setVisible(true)}>
        <Text>Show banner</Text>
      </Pressable>
      <BannerNotification
        visible={visible}
        onDismiss={() => setVisible(false)}
        onPress={() => setVisible(false)}
        topInset={44}
        style={{ backgroundColor: "#fff", padding: 12, justifyContent: "center" }}
      >
        <Text>Alex: Lunch at 1?</Text>
      </BannerNotification>
    </View>
  );
}
