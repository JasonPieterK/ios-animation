// MEASURED from a screen recording (TAB-02). Two edge springs: the leading edge overshoots, the trailing edge starts 100 ms later.
import React, { useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

const lead = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const trail = springFromRatio(values.trailSpring.dampingRatio, values.trailSpring.stiffness);

export type TabBarFloatingPillProps = {
  /** Screen content width in dp. */
  width: number;
  count: number;
  selected: number;
  onSelect: (i: number) => void;
  /** Icon + label for tab i. `active` is true for the selected tab. */
  renderTab: (i: number, active: boolean) => React.ReactNode;
  barColor?: string;
  lensColor?: string;
  bottomInset?: number;
};

export function TabBarFloatingPill({ width, count, selected, onSelect, renderTab, barColor = "rgba(28,28,30,0.9)", lensColor = "rgba(255,255,255,0.25)", bottomInset = values.bottomInsetDp }: TabBarFloatingPillProps) {
  const reduced = useReducedMotion();
  const barW = width - values.sideInsetDp * 2;
  const cell = (barW - values.cellPaddingDp * 2) / count;
  const leftOf = (i: number) => values.cellPaddingDp + i * cell + (cell - values.lensDp) / 2;
  const prev = useRef(selected);
  const left = useSharedValue(leftOf(selected));
  const right = useSharedValue(leftOf(selected) + values.lensDp);

  useEffect(() => {
    const tl = leftOf(selected);
    const tr = tl + values.lensDp;
    if (reduced) {
      left.value = withTiming(tl, calmTiming);
      right.value = withTiming(tr, calmTiming);
      return;
    }
    // Edge toward the destination leads; the other edge follows after trailDelayMs.
    const movingRight = selected >= prev.current;
    prev.current = selected;
    if (movingRight) {
      right.value = withSpring(tr, lead);
      left.value = withDelay(values.trailDelayMs, withSpring(tl, trail));
    } else {
      left.value = withSpring(tl, lead);
      right.value = withDelay(values.trailDelayMs, withSpring(tr, trail));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, cell, reduced]);

  const lensStyle = useAnimatedStyle(() => ({
    left: left.value,
    width: Math.max(values.lensDp * 0.6, right.value - left.value), // never thinner than 60% of the circle
  }));

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { left: values.sideInsetDp, right: values.sideInsetDp, bottom: bottomInset }]}>
      <View style={[styles.pill, { backgroundColor: barColor }]}>
        <Animated.View pointerEvents="none" style={[styles.lens, { backgroundColor: lensColor }, lensStyle]} />
        <View style={styles.row}>
          {Array.from({ length: count }, (_, i) => (
            <Pressable key={i} style={styles.tab} onPress={() => onSelect(i)}>
              {renderTab(i, i === selected)}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", height: values.barHeightDp },
  pill: { flex: 1, borderRadius: values.barHeightDp / 2 },
  lens: { position: "absolute", top: (values.barHeightDp - values.lensDp) / 2, height: values.lensDp, borderRadius: values.lensDp / 2 },
  row: { flex: 1, flexDirection: "row", paddingHorizontal: values.cellPaddingDp },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
});
