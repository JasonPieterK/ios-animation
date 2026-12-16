// ESTIMATED values (ANIM-16): researched, not measured. Tune on device.
import React, { useEffect, useMemo, useState } from "react";
import { BackHandler, Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type ActionSheetProps = {
  visible: boolean;
  onRequestClose: () => void;
  /** Rows of the action group (you draw dividers; use values.dividerDp / rowHeightDp if wanted). */
  children: React.ReactNode;
  /** Content of the separate Cancel group. */
  cancel: React.ReactNode;
  groupColor?: string;
  cancelColor?: string;
  dimColor?: string;
  insetBottom?: number;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

export function ActionSheet({ visible, onRequestClose, children, cancel, groupColor = "#fff", cancelColor = "#fff", dimColor = "#000", insetBottom = 0 }: ActionSheetProps) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0); // 0 hidden, 1 shown: drives dim and slide
  const h = useSharedValue(1);
  const start = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);

  const go = (to: number, velocity = 0) => {
    "worklet";
    const done = (fin?: boolean) => {
      if (fin && to === 0) runOnJS(setMounted)(false);
    };
    return reduced ? withTiming(to, calmTiming, done) : withSpring(to, { ...spring, velocity }, done);
  };

  useEffect(() => {
    if (visible) setMounted(true);
    p.value = go(visible ? 1 : 0); // cancels any running animation, keeps current value
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (onRequestClose(), true));
    return () => sub.remove();
  }, [visible, onRequestClose]);

  const pan = useMemo(() => Gesture.Pan()
    .onBegin(() => { start.value = p.value; })
    .onUpdate((e) => { p.value = Math.min(1, Math.max(0, start.value - e.translationY / h.value)); })
    .onEnd((e) => {
      if (e.velocityY > values.dismissFlingDpPerSec || p.value < 0.5) runOnJS(onRequestClose)();
      else p.value = go(1, -e.velocityY / h.value);
    }), [onRequestClose, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const dim = useAnimatedStyle(() => ({ opacity: values.dimAlpha * p.value }));
  const sheet = useAnimatedStyle(() => ({
    transform: [{ translateY: reduced ? 0 : interpolate(p.value, [0, 1], [h.value + values.bottomMarginDp * 2, 0]) }],
    opacity: reduced ? p.value : 1,
  }));

  if (!mounted) return null;
  const card: ViewStyle = { borderRadius: values.cornerDp, overflow: "hidden" };
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? "auto" : "none"}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: dimColor }, dim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onRequestClose} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View
          onLayout={(e) => { h.value = e.nativeEvent.layout.height; }}
          style={[{ position: "absolute", left: values.sideMarginDp, right: values.sideMarginDp, bottom: values.bottomMarginDp + insetBottom }, sheet]}
        >
          <View style={[card, { backgroundColor: groupColor }]}>{children}</View>
          <View style={[card, { backgroundColor: cancelColor, marginTop: values.groupGapDp, minHeight: values.rowHeightDp }]}>{cancel}</View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
