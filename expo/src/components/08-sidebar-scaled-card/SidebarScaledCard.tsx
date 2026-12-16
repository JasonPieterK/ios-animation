import React, { useCallback, useEffect, useMemo } from "react";
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export interface SidebarScaledCardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Always visible at the top of the sidebar. */
  sidebarHeader?: React.ReactNode;
  /** Fades and drifts in as the card slides. */
  sidebarContent: React.ReactNode;
  /** The page (becomes the card). */
  children: React.ReactNode;
  sidebarColor?: string;
  borderColor?: string;
}

export function SidebarScaledCard({
  open, onOpenChange, sidebarHeader, sidebarContent, children,
  sidebarColor = "#000", borderColor = "rgba(255,255,255,0.12)",
}: SidebarScaledCardProps) {
  const { width: W } = useWindowDimensions();
  const reduced = useReducedMotion();
  const p = useSharedValue(0); // 0 closed .. 1 open
  const startP = useSharedValue(0);
  const releaseVel = useSharedValue(0);
  const travel = W * values.pageOffsetFraction;
  const cfg = useMemo(() => springFromRatio(values.spring.dampingRatio, values.spring.stiffness), []);

  useEffect(() => {
    const to = open ? 1 : 0;
    p.value = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...cfg, velocity: releaseVel.value });
    releaseVel.value = 0;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const s = BackHandler.addEventListener("hardwareBackPress", () => { onOpenChange(false); return true; });
    return () => s.remove();
  }, [open, onOpenChange]);

  const pan = useMemo(() => Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-20, 20])
    .onBegin(() => { startP.value = p.value; p.value = p.value; }) // cancels running animation
    .onUpdate((e) => { p.value = Math.min(1, Math.max(0, startP.value + e.translationX / travel)); })
    .onEnd((e) => {
      const fling = values.flingVelocityDpPerSec;
      const next = e.velocityX > fling || (p.value > 0.5 && e.velocityX > -fling);
      releaseVel.value = e.velocityX / travel;
      if (next !== open) runOnJS(onOpenChange)(next);
      else p.value = withSpring(next ? 1 : 0, { ...cfg, velocity: releaseVel.value });
    }), [open, onOpenChange, travel, cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  const cardStyle = useAnimatedStyle(() => {
    const s = reduced ? 1 : interpolate(p.value, [0, 1], [1, values.pageScale]);
    return {
      transform: [{ translateX: reduced ? 0 : p.value * travel }, { scale: s }],
      transformOrigin: "left center",
      borderRadius: reduced ? 0 : values.pageCornerDp * p.value,
      borderWidth: p.value > 0 ? values.borderDp : 0,
    };
  });
  const listStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, (p.value - values.contentFadeStart) / (1 - values.contentFadeStart))),
    transform: [{ translateX: reduced ? 0 : -values.contentSlideDp * (1 - p.value) }],
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: sidebarColor }]}>
      {sidebarHeader}
      <Animated.View style={[{ flex: 1 }, listStyle]}>{sidebarContent}</Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[StyleSheet.absoluteFill, { overflow: "hidden", borderColor }, cardStyle]}>
          {children}
          {open && <Pressable style={StyleSheet.absoluteFill} onPress={close} />}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
