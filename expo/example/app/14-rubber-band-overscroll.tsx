import { Text, View } from "react-native";
import { RubberBandScroll } from "../../src/components/14-rubber-band-overscroll/RubberBandScroll";

export default function Demo() {
  return (
    <View style={{ flex: 1, backgroundColor: "#fff", paddingTop: 48 }}>
      <RubberBandScroll>
        {Array.from({ length: 30 }, (_, i) => (
          <Text key={i} style={{ padding: 16, fontSize: 16 }}>Row {i}</Text>
        ))}
      </RubberBandScroll>
    </View>
  );
}
