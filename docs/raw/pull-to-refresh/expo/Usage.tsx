import { useState } from "react";
import { Text, View } from "react-native";
import { PullToRefresh } from "../../src/components/11-pull-to-refresh/PullToRefresh";

export default function Demo() {
  const [refreshing, setRefreshing] = useState(false);
  const reload = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  };
  return (
    <View style={{ flex: 1, backgroundColor: "#eee" }}>
      <PullToRefresh refreshing={refreshing} onRefresh={reload}>
        {Array.from({ length: 30 }, (_, i) => (
          <Text key={i} style={{ padding: 16, backgroundColor: "#fff", marginBottom: 1 }}>
            Row {i + 1}
          </Text>
        ))}
      </PullToRefresh>
    </View>
  );
}
