// ESTIMATED values (ANIM-10): researched, not measured. Tune on device.
import React from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { SharedValue, useDerivedValue, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values as v } from "./values";

export type SegmentedControlProps = {
  segments: React.ReactNode[]; // 2-5 labels
  selectedIndex: number;
  onChange: (index: number) => void;
  trackColor?: string;
  pillColor?: string;
  /** Label colours (props, never baked in). String segments cross-fade by distance to the pill. */
  labelColor?: string;
  selectedLabelColor?: string;
  /** Override for non-string or custom labels. `selection` is a 0..1 shared value (1 = pill centred on this segment): use it in useAnimatedStyle to cross-fade custom nodes. */
  renderSegment?: (label: React.ReactNode, selected: boolean, selection: SharedValue<number>) => React.ReactNode;
};

// Weight can't interpolate smoothly, so stack a regular and a semibold label and cross-fade by pill distance.
function Label({ text, index, pos, color, selectedColor }: { text: string; index: number; pos: SharedValue<number>; color: string; selectedColor: string }) {
  const sel = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - Math.abs(pos.value - index)) }));
  const base = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.abs(pos.value - index)) }));
  const t = { fontSize: v.labelSp };
  return (
    <View>
      <Animated.Text style={[t, { color }, base]}>{text}</Animated.Text>
      <Animated.Text style={[t, StyleSheet.absoluteFill, { color: selectedColor, fontWeight: "600" }, sel]}>{text}</Animated.Text>
    </View>
  );
}

function Custom({ render, label, index, pos, selected }: { render: NonNullable<SegmentedControlProps["renderSegment"]>; label: React.ReactNode; index: number; pos: SharedValue<number>; selected: boolean }) {
  const selection = useDerivedValue(() => Math.max(0, 1 - Math.abs(pos.value - index)));
  return <>{render(label, selected, selection)}</>;
}

const move = springFromRatio(v.spring.dampingRatio, v.spring.stiffness);
const pressCfg = springFromRatio(v.pressSpring.dampingRatio, v.pressSpring.stiffness);

export function SegmentedControl({
  segments, selectedIndex, onChange, trackColor = "#ddd", pillColor = "#fff", labelColor = "#000", selectedLabelColor = "#000", renderSegment,
}: SegmentedControlProps) {
  const reduced = useReducedMotion();
  const n = segments.length;
  const width = useSharedValue(0);
  const pos = useSharedValue(selectedIndex); // the one progress value, in segment units
  const press = useSharedValue(0);
  const start = useSharedValue(0);
  const onPill = useSharedValue(false);
  const moved = useSharedValue(false);

  const goto = (to: number) => {
    "worklet";
    pos.value = reduced ? withTiming(to, calmTiming) : withSpring(to, move);
  };
  React.useEffect(() => { goto(selectedIndex); }, [selectedIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => {
      const seg = (width.value - 2 * v.pillInsetDp) / n;
      start.value = pos.value;
      moved.value = false;
      onPill.value = Math.floor(e.x / seg) === Math.round(pos.value);
      if (onPill.value && !reduced) press.value = withSpring(1, pressCfg);
    })
    .onUpdate((e) => {
      if (Math.abs(e.translationX) > 4) moved.value = true;
      const seg = (width.value - 2 * v.pillInsetDp) / n;
      if (onPill.value && moved.value) pos.value = Math.min(n - 1, Math.max(0, start.value + e.translationX / seg));
    })
    .onFinalize((e, success) => {
      press.value = withSpring(0, pressCfg);
      const seg = (width.value - 2 * v.pillInsetDp) / n;
      const to = !success ? Math.round(start.value)
        : onPill.value && moved.value ? Math.round(pos.value)
        : Math.min(n - 1, Math.max(0, Math.floor((e.x - v.pillInsetDp) / seg)));
      goto(to);
      if (to !== selectedIndex) scheduleOnRN(onChange, to);
    });

  const pillStyle = useAnimatedStyle(() => {
    const seg = (width.value - 2 * v.pillInsetDp) / n;
    return {
      width: seg,
      transform: [{ translateX: pos.value * seg }, { scale: 1 - (1 - v.pillPressedScale) * press.value }],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <View
        onLayout={(e) => { width.value = e.nativeEvent.layout.width; }}
        accessibilityRole="tablist"
        style={{ height: v.heightDp, borderRadius: v.trackCornerDp, backgroundColor: trackColor, padding: v.pillInsetDp }}
      >
        <Animated.View
          style={[{
            position: "absolute", top: v.pillInsetDp, left: v.pillInsetDp, bottom: v.pillInsetDp,
            borderRadius: v.pillCornerDp, backgroundColor: pillColor,
            elevation: v.pillShadowDp, shadowOpacity: 0.2, shadowRadius: v.pillShadowDp, shadowOffset: { width: 0, height: 1 },
          }, pillStyle]}
        />
        <View style={{ flex: 1, flexDirection: "row" }}>
          {segments.map((s, i) => (
            <View key={i} style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
              {renderSegment ? <Custom render={renderSegment} label={s} index={i} pos={pos} selected={i === selectedIndex} />
                : typeof s === "string" ? <Label text={s} index={i} pos={pos} color={labelColor} selectedColor={selectedLabelColor} /> : s}
            </View>
          ))}
        </View>
      </View>
    </GestureDetector>
  );
}
