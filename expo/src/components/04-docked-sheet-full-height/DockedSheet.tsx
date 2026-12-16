import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BackHandler, Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type DockedSheetProps = {
  visible: boolean;
  onRequestClose: () => void;
  children?: React.ReactNode;
  sheetColor?: string;
  scrimColor?: string;
  handleColor?: string;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

/** Render inside a full-screen parent. Page behind only dims (no scale). */
export function DockedSheet({
  visible,
  onRequestClose,
  children,
  sheetColor = "#fff",
  scrimColor = "#000",
  handleColor = "rgba(0,0,0,0.2)",
}: DockedSheetProps) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const height = useSharedValue(0);
  const p = useSharedValue(0); // 0 hidden .. 1 open; drives sheet and scrim
  const start = useSharedValue(0);

  const run = (to: number, velocity = 0) => {
    "worklet";
    p.value = reduced
      ? withTiming(to, calmTiming)
      : withSpring(to, { ...spring, velocity }, (done) => {
          if (done && to === 0) runOnJS(setMounted)(false);
        });
    if (reduced && to === 0) runOnJS(setMounted)(false); // shortcut: unmounts at once under reduced motion
  };

  useEffect(() => {
    if (visible) setMounted(true);
    if (visible || mounted) run(visible ? 1 : 0);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!visible) return;
    const s = BackHandler.addEventListener("hardwareBackPress", () => (onRequestClose(), true));
    return () => s.remove();
  }, [visible, onRequestClose]);

  const pan = useMemo(() => Gesture.Pan()
    .onStart(() => {
      start.value = p.value; // cancels running animation, continues from here
      p.value = p.value; // assigning cancels the running spring
    })
    .onUpdate((e) => {
      p.value = Math.min(1, Math.max(0, start.value - e.translationY / Math.max(height.value, 1)));
    })
    .onEnd((e) => {
      const closeP = 1 - p.value;
      const v = e.velocityY;
      if (v > values.dismiss.velocityDpPerSec || (closeP > values.dismiss.fractionThreshold && v > -values.dismiss.velocityDpPerSec)) {
        runOnJS(onRequestClose)();
        run(0, -v / Math.max(height.value, 1));
      } else run(1, -v / Math.max(height.value, 1));
    }), [onRequestClose, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: reduced ? 0 : (1 - p.value) * height.value }],
    opacity: height.value ? (reduced ? p.value : 1) : 0, // hidden until measured
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: p.value * values.scrimAlpha }));

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    height.value = e.nativeEvent.layout.height;
  }, [height]);
  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor }, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onRequestClose} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View
          onLayout={onLayout}
          style={[
            styles.sheet,
            { height: `${values.heightFraction * 100}%`, backgroundColor: sheetColor },
            sheetStyle,
          ]}
        >
          <View style={[styles.handle, { backgroundColor: handleColor }]} />
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: values.sideInsetDp,
    right: values.sideInsetDp,
    bottom: values.bottomInsetDp,
    borderTopLeftRadius: values.topCornerDp,
    borderTopRightRadius: values.topCornerDp,
    overflow: "hidden",
  },
  handle: { alignSelf: "center", marginTop: 8, width: 36, height: 5, borderRadius: 3 },
});
