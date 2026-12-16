import { useState } from "react";
import { Text, View } from "react-native";
import { PickerWheel } from "../../src/components/20-picker-wheel/PickerWheel";

const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));

export default function Screen() {
  const [idx, setIdx] = useState(8);
  return (
    <View style={{ flex: 1, padding: 24, paddingTop: 80, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 16, marginBottom: 16 }}>Selected: {hours[idx]}</Text>
      <PickerWheel items={hours} selectedIndex={idx} onSelected={setIdx} />
    </View>
  );
}
