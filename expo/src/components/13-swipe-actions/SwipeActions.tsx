// ESTIMATED values (ANIM-13): researched, not measured. Tune on device.
import React, { memo, useEffect, useMemo } from "react";
import { BackHandler, Pressable, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type SwipeActionItem = { key: string; color: string; onTrigger: () => void; children?: React.ReactNode };

export type SwipeActionRowProps = {
  /** First item is the outermost (leftmost) button: it stretches and fires on full swipe. */
  actions: SwipeActionItem[];
  children: React.ReactNode;
  rowColor?: string;
  /** Called when the row settles open, so the parent can close other rows. */
  onOpen?: () => void;
  /** Change this value to close the row (e.g. when another row opened). */
  closeSignal?: unknown;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const aw = values.actionWidthDp;

const Action = memo(function Action({ i, n, item, offset, onPress }: { i: number; n: number; item: SwipeActionItem; offset: SharedValue<number>; onPress: () => void }) {
  const open = aw * n;
  const box = useAnimatedStyle(() => {
    const r = -offset.value;
    const extra = i === 0 ? Math.max(0, r - open) : 0;
    return { transform: [{ translateX: (n - i) * aw * (1 - Math.min(r, open) / open) }, { scaleX: (aw + extra) / aw }] };
  });
  const label = useAnimatedStyle(() => {
    const extra = i === 0 ? Math.max(0, -offset.value - open) : 0;
    return { transform: [{ scaleX: aw / (aw + extra) }] }; // keep content undistorted
  });
  return (
    <Animated.View style={[styles.action, { right: (n - 1 - i) * aw, backgroundColor: item.color, transformOrigin: "right center" }, box]}>
      <Pressable style={styles.fill} onPress={onPress}><Animated.View style={label}>{item.children}</Animated.View></Pressable>
    </Animated.View>
  );
});

export function SwipeActionRow({ actions, children, rowColor = "transparent", onOpen, closeSignal }: SwipeActionRowProps) {
  const reduced = useReducedMotion();
  const n = actions.length;
  const open = aw * n;
  const offset = useSharedValue(0); // px, 0 closed, negative open: the single progress value
  const start = useSharedValue(0);
  const width = useSharedValue(1);
  const height = useSharedValue<number>(values.rowHeightDp);
  const isOpen = useSharedValue(false);

  const go = (to: number, velocity = 0, done?: (fin?: boolean) => void) => {
    "worklet";
    return reduced ? withTiming(to, calmTiming, done) : withSpring(to, { ...spring, velocity }, done);
  };
  const close = () => { offset.value = go(0); isOpen.value = false; };

  useEffect(() => { if (closeSignal !== undefined) close(); }, [closeSignal]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (offset.value > -1) return false;
      close();
      return true;
    });
    return () => sub.remove();
  }, []);

  const fullSwipe = () => {
    "worklet";
    offset.value = go(-width.value, 0, (fin) => {
      if (!fin) return;
      runOnJS(actions[0].onTrigger)();
      // shortcut: collapse animates layout height once per full swipe, not per drag frame
      height.value = withTiming(0, { duration: values.fullSwipeCollapseMs });
    });
  };

  const gesture = useMemo(() => {
  const pan = Gesture.Pan()
    .activeOffsetX([-values.directionLockDp, values.directionLockDp])
    .failOffsetY([-values.directionLockDp, values.directionLockDp])
    .onBegin(() => { start.value = offset.value; })
    .onUpdate((e) => { offset.value = Math.min(0, Math.max(-width.value, start.value + e.translationX)); })
    .onEnd((e) => {
      const x = -offset.value;
      if (x >= width.value * values.fullSwipeFraction) return fullSwipe();
      const opens = e.velocityX < -values.flingVelocityDpPerSec || (e.velocityX <= values.flingVelocityDpPerSec && x > open * values.snapFraction);
      offset.value = go(opens ? -open : 0, e.velocityX);
      if (opens && !isOpen.value) { isOpen.value = true; if (onOpen) runOnJS(onOpen)(); }
      if (!opens) isOpen.value = false;
    });
  const tap = Gesture.Tap().onEnd(() => { if (offset.value < -1) { offset.value = go(0); isOpen.value = false; } });
  return Gesture.Exclusive(pan, tap);
  }, [reduced, n, onOpen, actions[0]?.onTrigger]); // eslint-disable-line react-hooks/exhaustive-deps

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  const wrap = useAnimatedStyle(() => ({ height: height.value }));

  return (
    <Animated.View style={[styles.wrap, wrap]} onLayout={(e) => { width.value = e.nativeEvent.layout.width; }}>
      {actions.map((a, i) => (
        <Action key={a.key} i={i} n={n} item={a} offset={offset} onPress={() => { a.onTrigger(); close(); }} />
      ))}
      <GestureDetector gesture={gesture}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: rowColor }, rowStyle]}>
          <View style={styles.fill}>{children}</View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: "hidden" },
  fill: { flex: 1, justifyContent: "center", alignItems: "center" },
  action: { position: "absolute", top: 0, bottom: 0, width: aw },
});
