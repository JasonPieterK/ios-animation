import React from "react";
import { View } from "react-native";
import { ToggleSwitch } from "../../src/components/09-toggle-switch/ToggleSwitch";

export default function Screen() {
  const [on, setOn] = React.useState(false);
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ToggleSwitch value={on} onValueChange={setOn} trackOffColor="#E3E3E3" trackOnColor="#34B058" />
    </View>
  );
}
