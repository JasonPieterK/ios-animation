import React from "react";
import { View } from "react-native";
import { SegmentedControl } from "../../src/components/10-segmented-control/SegmentedControl";

export default function Screen() {
  const [i, setI] = React.useState(0);
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
      <SegmentedControl segments={["All", "Unread", "Starred"]} selectedIndex={i} onChange={setI} trackColor="#EDEDED" />
    </View>
  );
}
