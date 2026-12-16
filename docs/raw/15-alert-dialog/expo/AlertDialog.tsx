// ESTIMATED values (ANIM-15): researched, not measured. Tune on device.
import React from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import Animated, {
  interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { springs } from "../../tokens";
import { values as v } from "./values";

export type AlertDialogProps = {
  visible: boolean;
  onRequestClose: () => void; // back button; dim taps are ignored per spec
  children: React.ReactNode; // card content (text + buttons)
  cardColor?: string;
  dimColor?: string;
};

const open = springFromRatio(v.spring.dampingRatio, v.spring.stiffness);

export function AlertDialog({
  visible, onRequestClose, children, cardColor = "transparent", dimColor = "#000",
}: AlertDialogProps) {
  const reduced = useReducedMotion();
  const p = useSharedValue(0); // the one progress value: 0 hidden, 1 shown
  const [mounted, setMounted] = React.useState(visible);

  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      p.value = reduced ? withTiming(1, calmTiming) : withSpring(1, open);
    } else {
      const done = (finished?: boolean) => { "worklet"; if (finished) scheduleOnRN(setMounted, false); };
      // faster spring on close
      p.value = reduced ? withTiming(0, calmTiming, done) : withSpring(0, springs.critical, done);
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { onRequestClose(); return true; });
    return () => sub.remove();
  }, [visible, onRequestClose]);

  const dim = useAnimatedStyle(() => ({ opacity: p.value * v.dimAlpha }));
  const card = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, p.value)),
    transform: reduced ? [] : [{ scale: interpolate(p.value, [0, 1], [v.scaleFrom, 1]) }],
  }));

  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? "auto" : "none"}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: dimColor }, dim]} />
      <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          style={[{ width: v.widthDp, borderRadius: v.cornerDp, backgroundColor: cardColor, overflow: "hidden" }, card]}
        >
          {children}
        </Animated.View>
      </View>
    </View>
  );
}
