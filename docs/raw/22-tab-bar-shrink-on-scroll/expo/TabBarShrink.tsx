// MEASURED from a screen recording (TAB-01). Time-based spring triggered by scroll direction, not scroll-linked.
import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import Animated, {
  interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

/** One progress value: 0 = full pill, 1 = circle with the selected tab. Pass the handler to an Animated scroll view. */
export function useTabBarShrink() {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  const lastY = useSharedValue(0);
  const acc = useSharedValue(0); // signed distance scrolled in the current direction
  const go = (to: 0 | 1) => {
    "worklet";
    progress.value = reduced ? withTiming(to, calmTiming) : withSpring(to, spring);
  };
  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: (e) => { lastY.value = e.contentOffset.y; acc.value = 0; },
    onScroll: (e) => {
      const y = e.contentOffset.y;
      if (y <= 0) { acc.value = 0; if (progress.value > 0) go(0); lastY.value = y; return; }
      const d = y - lastY.value; lastY.value = y;
      if (d === 0) return;
      if (acc.value !== 0 && (d > 0) !== (acc.value > 0)) acc.value = 0; // direction change resets
      acc.value += d;
      if (acc.value >= values.collapseDistanceDp) go(1);
      else if (acc.value <= -values.expandDistanceDp) go(0);
    },
  });
  return { progress, onScroll };
}

export type TabBarShrinkProps = {
  progress: SharedValue<number>;
  /** Screen content width in dp. */
  width: number;
  count: number;
  selected: number;
  onSelect: (i: number) => void;
  /** Icon + label for tab i. Label should be wrapped with <TabLabel> so it fades first. */
  renderTab: (i: number, labelStyle: ReturnType<typeof useAnimatedStyle>) => React.ReactNode;
  renderAction?: () => React.ReactNode;
  onAction?: () => void;
  barColor?: string;
  collapsedTint?: string;
  bottomInset?: number;
};

function Tab({ i, selected, progress, tabW, onSelect, renderTab }: { i: number; selected: boolean; progress: SharedValue<number>; tabW: number; onSelect: (i: number) => void; renderTab: TabBarShrinkProps["renderTab"] }) {
  const labelStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - progress.value / values.labelFadeEndFraction) }));
  const style = useAnimatedStyle(() => ({
    opacity: selected ? 1 : Math.max(0, 1 - progress.value / values.othersFadeEndFraction),
    // selected tab slides to the circle centre
    transform: [
      { translateX: selected ? (values.barHeightDp / 2 - (i + 0.5) * tabW) * progress.value : 0 },
      { translateY: selected ? 7 * progress.value : 0 }, // icon re-centres when the label is gone
    ],
  }));
  return (
    <Pressable style={styles.tab} onPress={() => onSelect(i)}>
      <Animated.View style={[styles.tabInner, style]}>{renderTab(i, labelStyle)}</Animated.View>
    </Pressable>
  );
}

export function TabBarShrink({ progress, width, count, selected, onSelect, renderTab, renderAction, onAction, barColor = "rgba(255,255,255,0.9)", collapsedTint = "#cdebf5", bottomInset = values.bottomInsetDp }: TabBarShrinkProps) {
  const full = width - values.sideInsetDp * 2 - values.searchCircleDp - values.gapDp;
  const pillStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [full, values.barHeightDp]),
  }));
  const tintStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, progress.value)) }));
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { left: values.sideInsetDp, right: values.sideInsetDp, bottom: bottomInset }]}>
      <Animated.View style={[styles.pill, { backgroundColor: barColor }, pillStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: collapsedTint, borderRadius: values.barHeightDp / 2 }, tintStyle]} />
        {/* content keeps its full width; the pill clips it */}
        <View style={{ width: full, height: values.barHeightDp, flexDirection: "row" }}>
          {Array.from({ length: count }, (_, i) => (
            <Tab key={i} i={i} selected={i === selected} progress={progress} tabW={full / count} onSelect={onSelect} renderTab={renderTab} />
          ))}
        </View>
      </Animated.View>
      <Pressable onPress={onAction} style={[styles.action, { backgroundColor: barColor }]}>{renderAction?.()}</Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", height: values.barHeightDp, flexDirection: "row", justifyContent: "space-between" },
  pill: { height: values.barHeightDp, borderRadius: values.barHeightDp / 2, overflow: "hidden" },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabInner: { alignItems: "center" },
  action: { width: values.searchCircleDp, height: values.searchCircleDp, borderRadius: values.searchCircleDp / 2, alignItems: "center", justifyContent: "center" },
});
