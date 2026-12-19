import { Text, View } from "react-native";
import { HeroTitleCollapse } from "../../src/components/31-hero-title-collapse/HeroTitleCollapse";

const Btn = ({ t }: { t: string }) => (
  <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
    <Text>{t}</Text>
  </View>
);

export default function Screen() {
  return (
    <HeroTitleCollapse
      title="Dolomites"
      subtitle="ITALY · 24 TRAILS"
      left={<Btn t="‹" />}
      right={<Btn t="↑" />}
      hero={<View style={{ flex: 1, backgroundColor: "#5d6355" }} />}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <View key={i} style={{ height: 106, borderRadius: 22, backgroundColor: "#fff" }} />
      ))}
    </HeroTitleCollapse>
  );
}
