// ESTIMATED values (ANIM-14): researched, not measured. Tune on device.
import React, { useMemo } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export interface RubberBandScrollProps {
  /** Use the faster deceleration rate. */
  fast?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/** Raw distance x past the edge -> displayed offset (d = view length). */
function rubberBand(x: number, d: number) {
  "worklet";
  return x <= 0 || d <= 0 ? 0 : (1 - 1 / ((x * values.rubberCoefficient) / d + 1)) * d;
}

// shortcut: manual pan scroll (no native scroll view, no scrollbars); swap for a native list if you need virtualisation.
export function RubberBandScroll({ fast = false, style, children }: RubberBandScrollProps) {
  const reduced = useReducedMotion();
  const raw = useSharedValue(0); // unclamped scroll position (px); <0 or >max means past an edge
  const viewH = useSharedValue(1);
  const lastY = useSharedValue(0);
  const contentH = useSharedValue(1);
  const rate = fast ? values.decelerationFast : values.decelerationNormal;
  const spring = useMemo(() => springFromRatio(values.spring.dampingRatio, values.spring.stiffness), []);

  const pan = useMemo(() => Gesture.Pan()
    .onBegin(() => { cancelAnimation(raw); lastY.value = 0; })
    .onUpdate((e) => {
      const dy = e.translationY - lastY.value;
      lastY.value = e.translationY;
      const max = Math.max(0, contentH.value - viewH.value);
      const cur = raw.value;
      const over = cur < 0 ? -cur : cur > max ? cur - max : 0;
      const inward = (cur < 0 && dy < 0) || (cur > max && dy > 0);
      // slope of the rubber curve at this point
      const resist = over > 0 && !inward ? 1 / (1 + (over * values.rubberCoefficient) / viewH.value) ** 2 : 1;
      raw.value = cur - dy * resist;
    })
    .onEnd((e) => {
      const max = Math.max(0, contentH.value - viewH.value);
      const v = -e.velocityY;
      const back = (from: number, vel: number) => {
        "worklet";
        raw.value = reduced
          ? withTiming(Math.min(max, Math.max(0, from)), calmTiming)
          : withSpring(Math.min(max, Math.max(0, from)), { ...spring, velocity: vel });
      };
      if (raw.value < 0 || raw.value > max) return back(raw.value, v);
      const t0 = Date.now();
      raw.value = withDecay({ velocity: v, deceleration: rate, clamp: [0, max] }, (finished) => {
        // At an edge the leftover velocity (v * rate^ms) pushes through the curve, then springs back.
        const left = v * Math.pow(rate, Date.now() - t0);
        if (finished && Math.abs(left) > values.stopVelocityDpPerSec && (raw.value <= 0 || raw.value >= max)) {
          raw.value = withSpring(raw.value, { ...spring, velocity: reduced ? 0 : left });
        }
      });
    }), [rate, reduced, spring]); // eslint-disable-line react-hooks/exhaustive-deps

  const contentStyle = useAnimatedStyle(() => {
    const max = Math.max(0, contentH.value - viewH.value);
    const r = raw.value;
    const cap = viewH.value * values.maxOverscrollFractionOfView;
    const y = r < 0 ? Math.min(cap, rubberBand(-r, viewH.value)) : r > max ? -Math.min(cap, rubberBand(r - max, viewH.value)) : -r;
    return { transform: [{ translateY: y }] };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.fill, style]} onLayout={(e) => { viewH.value = e.nativeEvent.layout.height; }}>
        <Animated.View
          style={contentStyle}
          onLayout={(e) => { contentH.value = e.nativeEvent.layout.height; }}
        >
          {children}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, overflow: "hidden" } });
