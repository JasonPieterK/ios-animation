// ESTIMATED values (ANIM-18): researched, not measured. Tune on device.
import React, { memo, useEffect, useMemo } from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type TabBarSelectionProps = {
  count: number;
  selected: number;
  onSelect: (i: number) => void;
  /** Render one tab (icon + label). Its selected look is driven by the wrapper's alpha/scale. */
  renderTab: (i: number) => React.ReactNode;
  indicatorColor?: string;
  backgroundColor?: string;
};

const move = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const bounce = springFromRatio(values.bounceSpring.dampingRatio, values.bounceSpring.stiffness);
const press = springFromRatio(values.pressSpring.dampingRatio, values.pressSpring.stiffness);

const Tab = memo(function Tab({ i, pos, selected, onSelect, reduced, children }: { i: number; pos: SharedValue<number>; selected: boolean; onSelect: (i: number) => void; reduced: boolean; children: React.ReactNode }) {
  const pressed = useSharedValue(1);
  const pop = useSharedValue(1);
  useEffect(() => {
    if (!selected || reduced) return;
    pop.value = values.bounceScale;
    pop.value = withSpring(1, bounce);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = useMemo(() => Gesture.Tap()
    .onBegin(() => { pressed.value = reduced ? 1 : withSpring(values.pressScale, press); })
    .onFinalize(() => { pressed.value = reduced ? 1 : withSpring(1, press); })
    .onEnd((_e, ok) => { if (ok) onSelect(i); })
    .runOnJS(true), [reduced, onSelect]); // eslint-disable-line react-hooks/exhaustive-deps

  // one progress (pos) drives every tab's emphasis
  const style = useAnimatedStyle(() => {
    const emphasis = Math.min(1, Math.max(0, 1 - Math.abs(pos.value - i)));
    const s = pressed.value * pop.value;
    return { opacity: values.unselectedAlpha + (1 - values.unselectedAlpha) * emphasis, transform: [{ scale: s }] };
  });
  return (
    <GestureDetector gesture={tap}>
      <View style={styles.tab}><Animated.View style={style}>{children}</Animated.View></View>
    </GestureDetector>
  );
});

export function TabBarSelection({ count, selected, onSelect, renderTab, indicatorColor = "rgba(0,0,0,0.08)", backgroundColor = "transparent" }: TabBarSelectionProps) {
  const reduced = useReducedMotion();
  const pos = useSharedValue(selected); // fractional tab index
  const tabW = useSharedValue(0);

  useEffect(() => {
    pos.value = reduced ? withTiming(selected, calmTiming) : withSpring(selected, move);
  }, [selected, reduced]);

  const indicator = useAnimatedStyle(() => ({
    transform: [{ translateX: pos.value * tabW.value + (tabW.value - values.indicatorWidthDp) / 2 }],
  }));
  const onLayout = (e: LayoutChangeEvent) => { tabW.value = e.nativeEvent.layout.width / count; };

  return (
    <View style={[styles.bar, { backgroundColor }]} onLayout={onLayout}>
      <Animated.View style={[styles.pill, { backgroundColor: indicatorColor }, indicator]} />
      {Array.from({ length: count }, (_, i) => (
        <Tab key={i} i={i} pos={pos} selected={i === selected} onSelect={onSelect} reduced={reduced}>{renderTab(i)}</Tab>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", height: values.barHeightDp },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  pill: { position: "absolute", top: 4, left: 0, width: values.indicatorWidthDp, height: values.indicatorHeightDp, borderRadius: values.indicatorHeightDp / 2 },
});
