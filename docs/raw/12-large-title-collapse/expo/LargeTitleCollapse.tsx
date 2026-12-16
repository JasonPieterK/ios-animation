// ESTIMATED values (ANIM-12): researched, not measured. Tune on device.
import React from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export interface LargeTitleCollapseProps {
  /** Big left-aligned title (shown in the 52 dp area under the bar). */
  largeTitle: React.ReactNode;
  /** Small centered title inside the bar. */
  inlineTitle: React.ReactNode;
  /** Translucent bar colour, shown over (or instead of) the blur once content slides under the bar. */
  barColor?: string;
  hairlineColor?: string;
  /** BlurView intensity 1-100 behind the bar; 0 = colour only (use when blur is unavailable). */
  blurIntensity?: number;
  blurTint?: "light" | "dark" | "default" | "extraLight" | "systemMaterial";
  /** Slot for back/action buttons, rendered inside the bar. */
  barContent?: React.ReactNode;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const { navBarDp: BAR, largeAreaDp: LARGE, collapseDistanceDp: COLLAPSE } = values;
const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const clamp01 = (x: number) => {
  "worklet";
  return Math.min(1, Math.max(0, x));
};

export function LargeTitleCollapse({
  largeTitle, inlineTitle, barColor = "transparent", hairlineColor = "transparent", blurIntensity = 60, blurTint = "default", barContent, children, style,
}: LargeTitleCollapseProps) {
  const reduced = useReducedMotion();
  const ref = useAnimatedRef<Animated.ScrollView>();
  const y = useSharedValue(0); // the one driver: scroll offset in dp
  const snapY = useSharedValue(-1); // >= 0 while a snap animation owns the scroll position
  const width = useSharedValue(0);

  // Snap animation writes the scroll position every frame; a new drag cancels it.
  useAnimatedReaction(() => snapY.value, (v) => { if (v >= 0) scrollTo(ref, 0, v, false); });

  const settle = (vy: number) => {
    "worklet";
    const cur = y.value;
    if (cur <= 0 || cur >= COLLAPSE) return;
    const target = cur / COLLAPSE > values.snapThreshold || vy > 800 ? COLLAPSE : 0;
    snapY.value = cur;
    snapY.value = reduced
      ? withTiming(target, calmTiming)
      : withSpring(target, { ...spring, velocity: vy });
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => { y.value = e.contentOffset.y; },
    onBeginDrag: () => { snapY.value = -1; },
    onEndDrag: (e) => { settle(e.velocity?.y ? e.velocity.y * 1000 : 0); },
    onMomentumEnd: () => { settle(0); },
  });

  const barStyle = useAnimatedStyle(() => ({
    opacity: clamp01((y.value - COLLAPSE + values.blurRampDp) / values.blurRampDp),
  }));
  const inlineStyle = useAnimatedStyle(() => ({
    opacity: clamp01((y.value / COLLAPSE - values.inlineFadeStartFraction) / (1 - values.inlineFadeStartFraction)),
  }));
  const largeStyle = useAnimatedStyle(() => {
    const p = clamp01(y.value / COLLAPSE);
    const stretch = reduced ? 1 : Math.min(values.stretchMaxScale, 1 + Math.max(0, -y.value) * values.stretchPerDp);
    // scale from bottom-left: shift to centre origin, scale, shift back
    const dx = width.value / 2;
    const dy = LARGE / 2;
    return {
      opacity: 1 - clamp01(p / values.largeFadeEndFraction),
      transform: [
        { translateY: -Math.min(y.value, COLLAPSE) },
        { translateX: -dx }, { translateY: dy }, { scale: stretch }, { translateX: dx }, { translateY: -dy },
      ],
    };
  });

  return (
    <View style={[styles.fill, style]} onLayout={(e) => { width.value = e.nativeEvent.layout.width; }}>
      <Animated.ScrollView
        ref={ref}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: BAR + LARGE }}
      >
        {children}
      </Animated.ScrollView>
      <Animated.View pointerEvents="none" style={[styles.large, { top: BAR, height: LARGE }, largeStyle]}>
        {largeTitle}
      </Animated.View>
      <View style={[styles.bar, { height: BAR }]} pointerEvents="box-none">
        {/* blur layer fades in with scroll progress (opacity on the UI thread); colour sits on top as fallback tint */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, barStyle]}>
          {blurIntensity > 0 && !reduced && (
            <BlurView intensity={blurIntensity} tint={blurTint} experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />
          )}
          <View style={[StyleSheet.absoluteFill, { backgroundColor: barColor }]} />
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[styles.hairline, { height: values.hairlineDp, backgroundColor: hairlineColor }, barStyle]}
        />
        {barContent}
        <Animated.View pointerEvents="none" style={[styles.inline, inlineStyle]}>{inlineTitle}</Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  large: { position: "absolute", left: 16, right: 16, justifyContent: "flex-end" },
  bar: { position: "absolute", top: 0, left: 0, right: 0, justifyContent: "center" },
  inline: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center" },
  hairline: { position: "absolute", bottom: 0, left: 0, right: 0 },
});
