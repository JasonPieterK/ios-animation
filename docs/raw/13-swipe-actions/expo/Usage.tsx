import { useState } from "react";
import { Text, View } from "react-native";
import { SwipeActionList, SwipeActionRow } from "../../src/components/13-swipe-actions/SwipeActions";

const label = (t: string) => <Text style={{ color: "#fff" }}>{t}</Text>;

export default function Screen() {
  const [ids, setIds] = useState([0, 1, 2, 3]);
  const [signal, setSignal] = useState<{ except: number }>({ except: -1 });
  return (
    <View style={{ flex: 1, paddingTop: 24, backgroundColor: "#fff" }}>
      <SwipeActionList>
      {ids.map((i) => (
        <SwipeActionRow
          key={i}
          rowColor="#fff"
          onOpen={() => setSignal({ except: i })}
          closeSignal={signal.except === i ? undefined : signal}
          actions={[
            { key: "del", color: "#d33", onTrigger: () => setIds((l) => l.filter((x) => x !== i)), children: label("Delete") },
            { key: "mute", color: "#888", onTrigger: () => console.log("mute", i), children: label("Mute") },
          ]}
        >
          <Text>Row {i + 1}: swipe left</Text>
        </SwipeActionRow>
      ))}
      </SwipeActionList>
    </View>
  );
}
