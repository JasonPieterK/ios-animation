import React, { useEffect } from "react";
import { BackHandler, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type SwipeBackAnywhereProps = {
  open: boolean;
  onBack: () => void;
  root: React.ReactNode;
  detail: React.ReactNode;
  /** Detail page background (it must be opaque so the underlay does not show through). */
  detailColor?: string;
  dimColor?: string;
  shadowColor?: string;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

/** Swipe back from anywhere on the top screen. One progress value: 0 = root, 1 = detail.
 *  Keep fixed UI (bottom tab bar) outside this component so it stays put. */
export function SwipeBackAnywhere({ open, onBack, root, detail, detailColor = "#fff", dimColor = "#000", shadowColor = "#000" }: SwipeBackAnywhereProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(open ? 1 : 0);
  const width = useSharedValue(1);

  const animateTo = (to: number, velocity = 0) => {
    "worklet";
    progress.value = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...spring, velocity });
  };

  useEffect(() => {
    animateTo(open ? 1 : 0);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (onBack(), true));
    return () => sub.remove();
  }, [open, onBack]);

  // Whole screen is the touch area. The pan only activates for a clear RIGHT drag
  // (intent lock), and fails on a vertical move so ScrollViews keep working.
  const pan = Gesture.Pan()
    .enabled(open)
    .activeOffsetX([-9999, values.intentSlopDp])
    .failOffsetY([-values.intentSlopDp * values.intentRatio, values.intentSlopDp * values.intentRatio])
    .onBegin(() => { progress.value = progress.value; }) // cancels a running animation
    .onUpdate((e) => { progress.value = Math.min(1, Math.max(0, 1 - (e.translationX * values.followRatio) / width.value)); })
    .onEnd((e) => {
      const away = e.velocityX > values.dismiss.velocityDpPerSec || progress.value < values.dismiss.fractionThreshold;
      if (away) {
        scheduleOnRN(onBack);
        animateTo(0, -e.velocityX / width.value);
      } else animateTo(1, -e.velocityX / width.value);
    });

  const rootStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -values.underlayParallax * width.value * progress.value }],
  }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: values.underlayDim * progress.value }));
  const detailStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - progress.value) * width.value }],
    shadowOpacity: interpolate(progress.value, [0, 0.05, 0.99, 1], [0, values.shadowAlpha, values.shadowAlpha, 0]),
  }));

  return (
    <View style={styles.fill} onLayout={(e: LayoutChangeEvent) => { width.value = e.nativeEvent.layout.width; }}>
      <Animated.View style={[styles.fill, rootStyle]}>{root}</Animated.View>
      <Animated.View pointerEvents="none" style={[styles.fill, { backgroundColor: dimColor }, dimStyle]} />
      <GestureDetector gesture={pan}>
        <Animated.View
          pointerEvents={open ? "auto" : "none"}
          style={[styles.fill, styles.detail, { backgroundColor: detailColor, shadowColor }, detailStyle]}
        >
          {detail}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  detail: { shadowOffset: { width: -4, height: 0 }, shadowRadius: values.shadowDp / 2, elevation: values.shadowDp / 2 },
});
