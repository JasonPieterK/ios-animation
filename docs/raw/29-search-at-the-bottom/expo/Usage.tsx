import { useState } from "react";
import { View } from "react-native";
import { SearchAtBottom } from "../../src/components/29-search-at-the-bottom/SearchAtBottom";

const places = [
  { id: "1", title: "Kyoto, Japan", detail: "214 stays" },
  { id: "2", title: "Kyoto Station", detail: "48 stays" },
  { id: "3", title: "Gion, Kyoto", detail: "31 stays" },
  { id: "4", title: "Porto, Portugal", detail: "96 stays" },
];

export default function Screen() {
  const [q, setQ] = useState("");
  const results = q.length < 2 ? [] : places.filter((p) => p.title.toLowerCase().includes(q.toLowerCase().slice(0, 2)));
  return (
    <View style={{ flex: 1, backgroundColor: "#fbfaf8" }}>
      <SearchAtBottom query={q} onQueryChange={setQ} results={results} onResult={() => {}}>
        <View style={{ flex: 1, padding: 16, paddingTop: 70, gap: 16 }}>
          {Array.from({ length: 3 }, (_, i) => (
            <View key={i} style={{ height: 170, borderRadius: 22, backgroundColor: "#ebe9e5" }} />
          ))}
        </View>
      </SearchAtBottom>
    </View>
  );
}
