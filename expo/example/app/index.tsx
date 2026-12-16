import { Link } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { animations } from "../animations";

export default function Index() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
      {animations.map((a) => (
        <Link key={a.code} href={`/${a.route}` as never} style={{ padding: 12 }}>
          <View>
            <Text style={{ fontSize: 16 }}>
              {a.code} {a.name}
              {a.estimated ? "  (estimated)" : ""}
            </Text>
          </View>
        </Link>
      ))}
    </ScrollView>
  );
}
