import React from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { values } from "./values";

export type HeroTitleCollapseProps = {
  title: string;
  subtitle: string;
  /** The hero block (image). Its size is set here: 226 dp tall, rounded, inset 17 dp. */
  hero: React.ReactNode;
  /** List content below the hero. */
  children: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  pageColor?: string;
  barColor?: string; // about 80% tint of the page colour
  titleColor?: string;
};

/** Hero page with a title that collapses into the top bar. Scroll-linked, no spring.
 *  s = smoothstep(scroll / 146 dp). Title scale, x and y are functions of s. Use expo-blur BlurView inside the bar for a frosted look. */
export function HeroTitleCollapse({ title, subtitle, hero, children, left, right, pageColor = "#f2f0ec", barColor = "rgba(242,240,236,0.8)", titleColor = "#222" }: HeroTitleCollapseProps) {
  const scrollY = useSharedValue(0);
  const width = useSharedValue(1);
  const titleW = useSharedValue(1);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; });

  const titleStyle = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, scrollY.value / values.collapseDistanceDp));
    const k = t * t * (3 - 2 * t); // smoothstep
    const startCx = values.titleStartLeftDp + titleW.value / 2;
    const cx = startCx + (values.titleEndCenterXFraction * width.value - startCx) * k;
    const cy = (values.titleStartCenterYDp - scrollY.value) * (1 - k) + values.titleEndCenterYDp * k;
    return {
      transform: [
        { translateX: cx - startCx },
        { translateY: cy - values.titleStartCenterYDp },
        { scale: interpolate(k, [0, 1], [1, values.titleEndScale], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <View style={[styles.fill, { backgroundColor: pageColor }]} onLayout={(e: LayoutChangeEvent) => { width.value = e.nativeEvent.layout.width; }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>
        <View style={{ height: values.subtitleCenterYDp - 8 }} />
        <Animated.Text style={{ marginLeft: values.titleStartLeftDp, fontSize: 12, color: titleColor, opacity: 0.5 }}>{subtitle}</Animated.Text>
        <View style={{ height: values.heroTopDp - values.subtitleCenterYDp - 4 }} />
        <View style={{ marginHorizontal: values.heroInsetDp, height: values.heroHeightDp, borderRadius: values.heroCornerDp, overflow: "hidden" }}>{hero}</View>
        <View style={{ padding: values.heroInsetDp, gap: 16, paddingBottom: 140 }}>{children}</View>
      </Animated.ScrollView>

      <View pointerEvents="box-none" style={[styles.bar, { backgroundColor: barColor }]} />
      <View pointerEvents="box-none" style={styles.buttons}>{left}{right}</View>

      <Animated.Text
        numberOfLines={1}
        onLayout={(e: LayoutChangeEvent) => { titleW.value = e.nativeEvent.layout.width; }}
        style={[{ position: "absolute", left: values.titleStartLeftDp, top: values.titleStartCenterYDp - values.titleFontSp * 0.7, fontSize: values.titleFontSp, fontWeight: "700", color: titleColor }, titleStyle]}
      >
        {title}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  bar: { position: "absolute", left: 0, right: 0, top: 0, height: values.barHeightDp },
  buttons: { position: "absolute", left: 17, right: 17, top: values.titleEndCenterYDp - 19, flexDirection: "row", justifyContent: "space-between" },
});
