// ESTIMATED values (ANIM-19): researched, not measured. Tune on device.
import React, { useEffect, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useDerivedValue,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type Detent = "medium" | "large";

export type SheetDetentsProps = {
  page: React.ReactNode;
  /** Node, or render prop receiving the bottom inset (px clipped below the screen edge: travel at medium, 0 at large) so scrollables can pad themselves. */
  children?: React.ReactNode | ((contentBottomInset: SharedValue<number>) => React.ReactNode);
  initialDetent?: Detent;
  /** Called on back button while at medium (dismiss itself is ANIM-01/02/04). */
  onRequestClose?: () => void;
  sheetColor?: string;
  /** Colour behind the scaled page. */
  backdropColor?: string;
  scrimColor?: string;
  grabberColor?: string;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

/** Fills its parent. Progress p: 0 = medium, 1 = large. */
export function SheetDetents({
  page,
  children,
  initialDetent = "medium",
  onRequestClose,
  sheetColor = "#fff",
  backdropColor = "#000",
  scrimColor = "#000",
  grabberColor = "rgba(0,0,0,0.2)",
}: SheetDetentsProps) {
  const reduced = useReducedMotion();
  const [total, setTotal] = useState(0);
  const p = useSharedValue(initialDetent === "large" ? 1 : 0);
  const start = useSharedValue(0);
  const travel = useSharedValue(1);

  const largeH = total - values.largeTopGapDp;
  travel.value = Math.max(largeH - total * values.mediumFraction, 1);

  const go = (to: number, velocity = 0) => {
    "worklet";
    p.value = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...spring, velocity }); // velocity inherited
  };

  useEffect(() => {
    const s = BackHandler.addEventListener("hardwareBackPress", () => {
      if (p.value > 0.5) go(0);
      else if (onRequestClose) onRequestClose();
      else return false;
      return true;
    });
    return () => s.remove();
  }); // re-subscribe each render: handler reads latest props

  const pan = Gesture.Pan()
    .onStart(() => {
      start.value = p.value;
      p.value = p.value; // assigning cancels the running spring
    })
    .onUpdate((e) => {
      p.value = Math.min(1, Math.max(0, start.value - e.translationY / travel.value)); // 1:1, no rubber band
    })
    .onEnd((e) => {
      const v = e.velocityY;
      const projected = p.value - (v * values.projectionMs) / 1000 / travel.value;
      const to = v < -values.flingVelocityDpPerSec ? 1 : v > values.flingVelocityDpPerSec ? 0 : projected > 0.5 ? 1 : 0;
      go(to, -v / travel.value);
    });

  const tap = Gesture.Tap().onEnd(() => go(p.value > 0.5 ? 0 : 1));

  const pageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: reduced ? 1 : interpolate(p.value, [0, 1], [1, values.backgroundScale]) }],
    borderRadius: reduced ? 0 : p.value * values.backgroundCornerDp,
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: p.value * values.scrimAlpha }));
  const inset = useDerivedValue(() => (1 - p.value) * travel.value);
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - p.value) * travel.value }],
    opacity: reduced ? interpolate(p.value, [0, 1], [0.97, 1]) : 1,
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor }]} onLayout={(e) => setTotal(e.nativeEvent.layout.height)}>
      <Animated.View style={[StyleSheet.absoluteFill, { overflow: "hidden" }, pageStyle]}>
        {page}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor }, scrimStyle]} />
      </Animated.View>
      {total > 0 && (
        <GestureDetector gesture={pan}>
          <Animated.View
            style={[
              styles.sheet,
              { height: largeH, backgroundColor: sheetColor },
              sheetStyle,
            ]}
          >
            <GestureDetector gesture={tap}>
              <View style={styles.grabberHit}>
                <View style={[styles.grabber, { backgroundColor: grabberColor }]} />
              </View>
            </GestureDetector>
            {/* content is laid out at the large height, so large shows no blank space; at medium its bottom is clipped by the screen edge (translate only, no per-frame layout) */}
            <View style={{ flex: 1 }}>{typeof children === "function" ? children(inset) : children}</View>
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: values.sheetCornerDp,
    borderTopRightRadius: values.sheetCornerDp,
    overflow: "hidden",
  },
  grabberHit: { alignItems: "center", paddingTop: values.grabberTopDp, paddingBottom: 12 },
  grabber: { width: values.grabberWidthDp, height: values.grabberHeightDp, borderRadius: values.grabberHeightDp / 2 },
});
