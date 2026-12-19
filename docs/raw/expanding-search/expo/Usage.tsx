import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { SearchBarExpand } from "../../src/components/07-search-bar-expand/SearchBarExpand";

export default function Demo() {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={{ flex: 1, justifyContent: "flex-end", padding: 16, backgroundColor: "#eee" }}>
      <SearchBarExpand
        expanded={expanded}
        onExpandedChange={setExpanded}
        searchIcon={<Text>S</Text>}
        closeIcon={<Text>X</Text>}
        field={<TextInput placeholder="Filter" />}
        action={<Text style={{ backgroundColor: "#ccc", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22 }}>New</Text>}
        avoidKeyboard
        fieldStyle={{ backgroundColor: "#fff", borderColor: "#999", borderWidth: 1, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 }}
        closeStyle={{ backgroundColor: "#fff" }}
      />
    </View>
  );
}
