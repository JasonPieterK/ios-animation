import React from "react";
import { Button, Pressable, Text, View } from "react-native";
import { AlertDialog } from "../../src/components/15-alert-dialog/AlertDialog";

export default function Screen() {
  const [show, setShow] = React.useState(false);
  const close = () => setShow(false);
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Button title="Delete" onPress={() => setShow(true)} />
      <AlertDialog visible={show} onRequestClose={close} cardColor="#f4f4f4">
        <View style={{ padding: 20, alignItems: "center" }}>
          <Text style={{ fontWeight: "700" }}>Delete chat?</Text>
          <Text style={{ textAlign: "center" }}>This cannot be undone.</Text>
        </View>
        <View style={{ flexDirection: "row" }}>
          {["Cancel", "Delete"].map((t) => (
            <Pressable key={t} onPress={close} style={({ pressed }) => ({
              flex: 1, height: 44, alignItems: "center", justifyContent: "center",
              backgroundColor: pressed ? "rgba(0,0,0,0.1)" : "transparent",
            })}><Text>{t}</Text></Pressable>
          ))}
        </View>
      </AlertDialog>
    </View>
  );
}
