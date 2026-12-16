// ESTIMATED values (ANIM-20): researched, not measured. Tune on device.
import React, { memo, useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type PickerWheelProps = {
  items: string[];
  selectedIndex: number;
  onSelected: (index: number) => void;
  /** Text colour of every row. */
  textColor?: string;
  fontSize?: number;
  bandColor?: string;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const H = values.rowHeightDp;
const RAD = Math.PI / 180;

const BUFFER = 3; // extra rows mounted beyond the visible half-window
const HALF = Math.ceil(values.visibleRows / 2) + BUFFER;
const MAX_EXTRA = 12; // cap on velocity-widened rows each side, keeps the mounted count light

const Row = memo(function Row({ i, pos, label, textColor, fontSize }: { i: number; pos: SharedValue<number>; label: string; textColor: string; fontSize: number }) {
  const style = useAnimatedStyle(() => {
    const d = i - pos.value;
    const angle = Math.max(-90, Math.min(90, d * values.rowAngleDeg));
    const rad = angle * RAD;
    const radius = H / (values.rowAngleDeg * RAD); // cylinder: neighbours are H apart at centre
    return {
      opacity: Math.max(0, 1 - values.alphaFalloffPerRow * Math.abs(d)),
      transform: [
        { perspective: values.cameraDistanceDp },
        { translateY: radius * Math.sin(rad) },
        { rotateX: `${-angle}deg` },
        { scale: Math.max(0.2, Math.cos(rad)) },
      ],
    };
  });
  return (
    <Animated.View style={[styles.row, { top: (values.visibleRows * H - H) / 2 }, style]}>
      <Animated.Text style={{ color: textColor, fontSize }}>{label}</Animated.Text>
    </Animated.View>
  );
});

export function PickerWheel({ items, selectedIndex, onSelected, textColor = "#000", fontSize = 20, bandColor = "rgba(0,0,0,0.08)" }: PickerWheelProps) {
  const reduced = useReducedMotion();
  const pos = useSharedValue(selectedIndex); // fractional row index; the one progress value
  const start = useSharedValue(0);
  const last = items.length - 1;
  const vel = useSharedValue(0); // |rows/s| while dragging
  const target = useSharedValue(selectedIndex); // projected fling end, render-ahead
  const [win, setWin] = useState<[number, number]>([Math.max(0, selectedIndex - HALF), Math.min(last, selectedIndex + HALF)]);
  // Window is computed on the UI thread from position, velocity and projected end; JS only mounts rows.
  useAnimatedReaction(
    () => {
      const c = Math.round(pos.value);
      const extra = Math.min(MAX_EXTRA, Math.ceil(Math.abs(vel.value) * 0.3));
      const t = Math.max(c - HALF - extra, Math.min(c + HALF + extra, Math.round(target.value)));
      const lo = Math.max(0, Math.min(c, t) - HALF - (t < c ? 0 : extra));
      const hi = Math.min(last, Math.max(c, t) + HALF + (t > c ? 0 : extra));
      return lo * 1000003 + hi;
    },
    (k, prev) => { if (k !== prev) scheduleOnRN(setWin, [Math.floor(k / 1000003), k % 1000003]); },
  );
  const [lo, hi] = win;

  const settle = (target: number, velocity = 0) => {
    "worklet";
    const t = Math.max(0, Math.min(last, target));
    pos.value = reduced ? withTiming(t, calmTiming) : withSpring(t, { ...spring, velocity });
    scheduleOnRN(onSelected, t);
  };

  useEffect(() => {
    if (Math.round(pos.value) !== selectedIndex) pos.value = reduced ? withTiming(selectedIndex, calmTiming) : withSpring(selectedIndex, spring);
  }, [selectedIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const gesture = useMemo(() => {
  const pan = Gesture.Pan()
    .onBegin(() => { start.value = pos.value; pos.value = pos.value; }) // stops a running animation
    .onUpdate((e) => { vel.value = e.velocityY / H; target.value = pos.value; pos.value = Math.max(0, Math.min(last, start.value - e.translationY / H)); })
    .onEnd((e) => {
      const v = -e.velocityY / H; // rows/s
      const t = Math.max(0, Math.min(last, Math.round(pos.value + (v * values.flingProjectionMs) / 1000)));
      vel.value = 0; target.value = t; // mount rows toward the end before the spring gets there
      settle(t, v);
    });

  const tap = Gesture.Tap().onEnd((e) => {
    if (!values.tapToRow) return;
    const t = Math.round(pos.value + (e.y - (values.visibleRows * H) / 2) / H);
    target.value = t;
    settle(t);
  });
  return Gesture.Exclusive(pan, tap);
  }, [last, reduced, onSelected]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <GestureDetector gesture={gesture}>
      <View style={styles.wheel}>
        <View style={[styles.band, { backgroundColor: bandColor }]} pointerEvents="none" />
        {items.slice(lo, hi + 1).map((label, k) => (
          <Row key={lo + k} i={lo + k} pos={pos} label={label} textColor={textColor} fontSize={fontSize} />
        ))}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wheel: { height: H * values.visibleRows, overflow: "hidden" },
  band: { position: "absolute", left: 8, right: 8, top: (H * (values.visibleRows - 1)) / 2, height: H, borderRadius: values.selectionCornerDp },
  row: { position: "absolute", left: 0, right: 0, height: H, alignItems: "center", justifyContent: "center" },
});
