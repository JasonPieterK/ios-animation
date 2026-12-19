// MEASURED from a screen recording (TAB-04). Scroll-linked: pages follow the finger, the capsule follows the same offset.
import React from "react";
import { Pressable, StyleSheet, View, useWindowDimensions, type ViewStyle } from "react-native";
import Animated, {
  interpolateColor, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue,
} from "react-native-reanimated";
import { springFromRatio } from "../../springFromRatio";
import { useReducedMotion } from "../../reducedMotion";
import { values } from "./values";

/** Release spring from the clip (critically damped). The native paging snap below is the closest ScrollView can do;
 *  use it with react-native-pager-view / a Pan gesture + withSpring to get the exact release. */
export const releaseSpring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

export type TabBarSwipeTabsProps = {
  labels: string[];
  renderPage: (i: number) => React.ReactNode;
  renderIcon?: (i: number, tint: string) => React.ReactNode;
  barColor?: string;
  capsuleColor?: string;
  labelColor?: string;
  labelOnCapsule?: string;
  style?: ViewStyle;
};

function TabCell({ i, x, width, label, onPress, renderIcon, labelColor, labelOnCapsule }: {
  i: number; x: SharedValue<number>; width: number; label: string; onPress: () => void;
  renderIcon?: TabBarSwipeTabsProps["renderIcon"]; labelColor: string; labelOnCapsule: string;
}) {
  // 1 when the capsule is under this tab, 0 when one cell away
  const textStyle = useAnimatedStyle(() => {
    const on = Math.min(1, Math.max(0, 1 - Math.abs(x.value / width - i)));
    return { color: interpolateColor(on, [0, 1], [labelColor, labelOnCapsule]) };
  });
  return (
    <Pressable style={styles.cell} onPress={onPress}>
      {renderIcon?.(i, labelColor)}
      <Animated.Text style={[styles.label, textStyle]}>{label}</Animated.Text>
    </Pressable>
  );
}

export function TabBarSwipeTabs({
  labels, renderPage, renderIcon, style,
  barColor = "rgba(255,255,255,0.95)", capsuleColor = "#2a1f18", labelColor = "#2a1f18", labelOnCapsule = "#ffffff",
}: TabBarSwipeTabsProps) {
  const { width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const x = useSharedValue(0); // scroll offset in dp: the ONE value
  const onScroll = useAnimatedScrollHandler((e) => { x.value = e.contentOffset.x; });
  const barW = width - values.barInsetDp * 2;
  const cell = barW / labels.length;
  const capsuleStyle = useAnimatedStyle(() => ({
    // pages move `width` per tab, the capsule moves `cell` per tab
    transform: [{ translateX: (x.value / width) * cell }],
  }));
  return (
    <View style={[StyleSheet.absoluteFill, style]}>
      <Animated.ScrollView
        ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onScroll={onScroll} scrollEventThrottle={16} decelerationRate="fast" bounces
      >
        {labels.map((_, i) => (
          <View key={i} style={{ width, paddingHorizontal: values.pageInsetDp }}>{renderPage(i)}</View>
        ))}
      </Animated.ScrollView>
      <View pointerEvents="box-none" style={[styles.bar, { left: values.barInsetDp, right: values.barInsetDp, bottom: values.barBottomDp, backgroundColor: barColor }]}>
        <Animated.View style={[styles.capsule, {
          left: (cell - values.capsuleWidthDp) / 2, top: (values.barHeightDp - values.capsuleHeightDp) / 2,
          width: values.capsuleWidthDp, height: values.capsuleHeightDp, backgroundColor: capsuleColor,
        }, capsuleStyle]} />
        {labels.map((label, i) => (
          <TabCell key={i} i={i} x={x} width={width} label={label} renderIcon={renderIcon}
            labelColor={labelColor} labelOnCapsule={labelOnCapsule}
            onPress={() => ref.current?.scrollTo({ x: i * width, animated: !reduced })} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", height: values.barHeightDp, borderRadius: values.barHeightDp / 2, flexDirection: "row", alignItems: "center" },
  capsule: { position: "absolute", borderRadius: 999 },
  cell: { flex: 1, height: "100%", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  label: { fontSize: 12 },
});
