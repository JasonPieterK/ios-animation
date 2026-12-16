// ESTIMATED values (ANIM-09): researched, not measured. Tune on device.
import React from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  interpolateColor, useAnimatedStyle, useSharedValue, withSpring, withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values as v } from "./values";

export type ToggleSwitchProps = {
  value: boolean;
  onValueChange: (value: boolean) => void;
  trackOffColor?: string;
  trackOnColor?: string;
  thumbColor?: string;
};

const move = springFromRatio(v.spring.dampingRatio, v.spring.stiffness);
const pressCfg = springFromRatio(v.pressSpring.dampingRatio, v.pressSpring.stiffness);
const travel = v.trackWidthDp - 2 * v.thumbInsetDp - v.thumbDp;
const grow = v.thumbPressedWidthDp - v.thumbDp;

export function ToggleSwitch({
  value, onValueChange, trackOffColor = "#888", trackOnColor = "#0a0", thumbColor = "#fff",
}: ToggleSwitchProps) {
  const reduced = useReducedMotion();
  const p = useSharedValue(value ? 1 : 0); // the one progress value: 0 off, 1 on
  const press = useSharedValue(0);
  const start = useSharedValue(0);
  const moved = useSharedValue(false);

  const goto = (to: number) => {
    "worklet";
    p.value = reduced ? withTiming(to, calmTiming) : withSpring(to, move); // new write cancels and inherits velocity
  };
  const setPress = (to: number) => {
    "worklet";
    press.value = reduced ? 0 : withSpring(to, pressCfg);
  };

  React.useEffect(() => { goto(value ? 1 : 0); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = React.useMemo(() => Gesture.Pan()
    .minDistance(0)
    .onBegin(() => { start.value = p.value; moved.value = false; setPress(1); })
    .onUpdate((e) => {
      if (Math.abs(e.translationX) > 4) moved.value = true;
      if (moved.value) p.value = Math.min(1, Math.max(0, start.value + e.translationX / travel));
    })
    .onFinalize((e, success) => {
      setPress(0);
      if (!success) return goto(start.value);
      const next = moved.value ? (p.value > v.commitFraction ? 1 : 0) : start.value > 0.5 ? 0 : 1;
      goto(next);
      if ((next === 1) !== value) scheduleOnRN(onValueChange, next === 1);
    }), [reduced, value, onValueChange]); // eslint-disable-line react-hooks/exhaustive-deps

  const trackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(p.value, [0, 1], [trackOffColor, trackOnColor]),
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: p.value * travel + (grow * press.value * (1 - 2 * p.value)) / 2 },
      { scaleX: 1 + (grow / v.thumbDp) * press.value },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        style={[{
          width: v.trackWidthDp, height: v.trackHeightDp, borderRadius: v.trackHeightDp / 2,
          padding: v.thumbInsetDp,
        }, trackStyle]}
      >
        <Animated.View
          style={[{
            width: v.thumbDp, height: v.thumbDp, borderRadius: v.thumbDp / 2, backgroundColor: thumbColor,
            elevation: v.thumbShadowDp, shadowOpacity: 0.25, shadowRadius: v.thumbShadowDp,
            shadowOffset: { width: 0, height: 1 },
          }, thumbStyle]}
        />
      </Animated.View>
    </GestureDetector>
  );
}
