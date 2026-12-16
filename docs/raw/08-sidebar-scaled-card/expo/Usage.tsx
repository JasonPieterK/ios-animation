import React, { useState } from "react";
import { Button, Text, View } from "react-native";
import { SidebarScaledCard } from "../../src/components/08-sidebar-scaled-card/SidebarScaledCard";

export default function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <SidebarScaledCard
      open={open}
      onOpenChange={setOpen}
      sidebarColor="#000"
      sidebarHeader={<Text style={{ color: "#fff", fontSize: 22, padding: 24, paddingTop: 56 }}>Workspace</Text>}
      sidebarContent={<View style={{ padding: 24, gap: 8 }}>{["Everything", "General", "Random"].map((t) => <Text key={t} style={{ color: "#fff" }}>{t}</Text>)}</View>}
    >
      <View style={{ flex: 1, backgroundColor: "#fff", justifyContent: "center", padding: 24 }}>
        <Button title="Menu" onPress={() => setOpen(true)} />
      </View>
    </SidebarScaledCard>
  );
}
