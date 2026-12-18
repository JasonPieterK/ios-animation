import React, { useEffect, useMemo, useState } from "react";
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export interface SheetValues {
  sideInsetDp: number; bottomInsetDp: number; sheetCornerDp: number; heightFraction: number;
  backgroundScale: number; backgroundCornerDp: number; scrimAlpha: number;
  spring: { dampingRatio: number; stiffness: number };
  dismiss: { fractionThreshold: number; velocityDpPerSec: number };
}

export interface FloatingSheetScaledProps {
  visible: boolean;
  onRequestClose: () => void;
  /** The page behind the sheet. */
  children: React.ReactNode;
  /** Sheet card content. */
  sheet: React.ReactNode;
  sheetColor?: string;
  /** Colour shown behind the shrunken page. */
  behindColor?: string;
}

/** Shared engine for ANIM-01 / ANIM-02: one progress value (0 hidden .. 1 open) drives page, scrim and sheet. */
export function FloatingSheetEngine({
  v, visible, onRequestClose, children, sheet, sheetColor = "#fff", behindColor = "#000",
}: FloatingSheetScaledProps & { v: SheetValues }) {
  const { height: H } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const p = useSharedValue(0);
  const releaseVel = useSharedValue(0); // progress/s from the last drag
  const startP = useSharedValue(0);
  const sheetH = H * v.heightFraction;
  const travel = sheetH + v.bottomInsetDp;
  const cfg = useMemo(() => springFromRatio(v.spring.dampingRatio, v.spring.stiffness), [v]);

  useEffect(() => {
    if (visible) setMounted(true);
    const to = visible ? 1 : 0;
    const done = (fin?: boolean) => { "worklet"; if (fin && !to) runOnJS(setMounted)(false); };
    p.value = reduced ? withTiming(to, calmTiming, done) : withSpring(to, { ...cfg, velocity: releaseVel.value }, done);
    releaseVel.value = 0;
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!visible) return;
    const s = BackHandler.addEventListener("hardwareBackPress", () => { onRequestClose(); return true; });
    return () => s.remove();
  }, [visible, onRequestClose]);

  const pan = useMemo(() => Gesture.Pan()
    .activeOffsetY([-8, 8])
    .onBegin(() => { startP.value = p.value; p.value = p.value; }) // assigning cancels the running animation
    .onUpdate((e) => { p.value = Math.min(1, Math.max(0, startP.value - e.translationY / travel)); })
    .onEnd((e) => {
      const vDp = e.velocityY; // dp/s downward
      const close = vDp > v.dismiss.velocityDpPerSec ||
        (1 - p.value > v.dismiss.fractionThreshold && vDp > -v.dismiss.velocityDpPerSec);
      releaseVel.value = -e.velocityY / travel;
      if (close) runOnJS(onRequestClose)();
      else p.value = withSpring(1, { ...cfg, velocity: releaseVel.value });
    }), [travel, v, cfg, onRequestClose, p, startP, releaseVel]);

  const pageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : interpolate(p.value, [0, 1], [1, v.backgroundScale]) }],
    borderRadius: reduced ? 0 : v.backgroundCornerDp * p.value,
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: v.scrimAlpha * p.value }));
  const sheetStyle = useAnimatedStyle(() =>
    reduced ? { opacity: p.value } : { transform: [{ translateY: (1 - p.value) * travel }] });

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: behindColor }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { overflow: "hidden" }, pageStyle]}>
        {children}
        <Animated.View
          pointerEvents={mounted ? "auto" : "none"}
          style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, scrimStyle]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onRequestClose} />
        </Animated.View>
      </Animated.View>
      {mounted && (
        <GestureDetector gesture={pan}>
          <Animated.View
            style={[{
              position: "absolute", left: v.sideInsetDp, right: v.sideInsetDp, bottom: v.bottomInsetDp,
              height: sheetH, backgroundColor: sheetColor, overflow: "hidden",
              ...(v.sideInsetDp === 0 && v.bottomInsetDp === 0
                ? { borderTopLeftRadius: v.sheetCornerDp, borderTopRightRadius: v.sheetCornerDp }
                : { borderRadius: v.sheetCornerDp }),
            }, sheetStyle]}
          >
            {sheet}
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}

/** ANIM-01: page behind shrinks and rounds while a floating card rises. */
export const FloatingSheetScaled = React.memo(function FloatingSheetScaled(props: FloatingSheetScaledProps) {
  return <FloatingSheetEngine v={values} {...props} />;
});
