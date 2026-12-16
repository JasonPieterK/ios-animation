import React, { useCallback, useEffect, useMemo } from "react";
import { BackHandler, Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type SidebarRevealProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sidebar: React.ReactNode;
  children: React.ReactNode;
  /** Page background (needed so the rounded corners show). */
  pageColor?: string;
  dimColor?: string;
  shadowColor?: string;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

export function SidebarReveal({ open, onOpenChange, sidebar, children, pageColor = "#fff", dimColor = "#000", shadowColor = "#000" }: SidebarRevealProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(open ? 1 : 0);
  const width = useSharedValue(1);
  const start = useSharedValue(0);

  const animateTo = (to: number, velocity = 0) => {
    "worklet";
    progress.value = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...spring, velocity });
  };

  useEffect(() => {
    animateTo(open ? 1 : 0);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (onOpenChange(false), true));
    return () => sub.remove();
  }, [open, onOpenChange]);

  // Drag anywhere on the page: open with swipe right, close with swipe left.
  const pan = useMemo(() => Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-20, 20])
    .onBegin(() => { start.value = progress.value; progress.value = progress.value; })
    .onUpdate((e) => {
      const p = start.value + e.translationX / (width.value * values.pageOffsetFraction);
      progress.value = Math.min(1, Math.max(0, p));
    })
    .onEnd((e) => {
      const fling = Math.abs(e.velocityX) > values.flingVelocityDpPerSec;
      const target = fling ? (e.velocityX > 0 ? 1 : 0) : progress.value > 0.5 ? 1 : 0;
      animateTo(target, e.velocityX / (width.value * values.pageOffsetFraction));
      scheduleOnRN(onOpenChange, target === 1);
    }), [onOpenChange, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * values.pageOffsetFraction * width.value }],
    shadowOpacity: 0.3 * Math.min(1, progress.value * 4),
  }));
  const sidebarStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -values.sidebarParallax * width.value * (1 - progress.value) }],
  }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: values.sidebarDim * (1 - progress.value) }));

  const onLayout = useCallback((e: LayoutChangeEvent) => { width.value = e.nativeEvent.layout.width; }, [width]);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  return (
    <View style={styles.fill} onLayout={onLayout}>
      <Animated.View style={[styles.fill, sidebarStyle]}>{sidebar}</Animated.View>
      <Animated.View pointerEvents="none" style={[styles.fill, { backgroundColor: dimColor }, dimStyle]} />
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.fill, styles.page, { backgroundColor: pageColor, shadowColor }, pageStyle]}>
          {children}
          {open && <Pressable style={styles.fill} onPress={close} />}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  page: {
    borderTopLeftRadius: values.pageCornerDp,
    borderBottomLeftRadius: values.pageCornerDp,
    overflow: "hidden",
    shadowOffset: { width: -4, height: 0 },
    shadowRadius: 12,
    elevation: 12,
  },
});
