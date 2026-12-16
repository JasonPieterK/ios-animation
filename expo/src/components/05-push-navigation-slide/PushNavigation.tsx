import React, { useEffect } from "react";
import { BackHandler, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type PushNavigationProps = {
  pushed: boolean;
  onBack: () => void;
  root: React.ReactNode;
  detail: React.ReactNode;
  /** Detail page background (needed so the rounded corners show). */
  detailColor?: string;
  /** Optional header titles, cross-faded and nudged by the same progress. */
  rootTitle?: React.ReactNode;
  detailTitle?: React.ReactNode;
  /** Top inset of the title row. */
  titleTop?: number;
  dimColor?: string;
  shadowColor?: string;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

export function PushNavigation({ pushed, onBack, root, detail, detailColor = "#fff", rootTitle, detailTitle, titleTop = 0, dimColor = "#000", shadowColor = "#000" }: PushNavigationProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(pushed ? 1 : 0); // 0 = root, 1 = detail
  const width = useSharedValue(1);

  const animateTo = (to: number, velocity = 0) => {
    "worklet";
    progress.value = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...spring, velocity });
  };

  useEffect(() => {
    animateTo(pushed ? 1 : 0); // starts from the current value, so mid-flight changes are fine
  }, [pushed]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!pushed) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (onBack(), true));
    return () => sub.remove();
  }, [pushed, onBack]);

  // Edge strip: finger drives progress 1:1, release pops on fling or past halfway.
  const edge = Gesture.Pan()
    .onBegin(() => { progress.value = progress.value; }) // cancels a running animation
    .onUpdate((e) => { progress.value = Math.min(1, Math.max(0, 1 - e.translationX / width.value)); })
    .onEnd((e) => {
      if (e.velocityX > values.popVelocityDpPerSec || progress.value < 0.5) {
        scheduleOnRN(onBack);
        animateTo(0, -e.velocityX / width.value);
      } else animateTo(1, -e.velocityX / width.value);
    });

  const rootStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -values.rootParallax * width.value * progress.value }],
  }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: values.rootDim * progress.value }));
  const detailStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - progress.value) * width.value }],
    shadowOpacity: interpolate(progress.value, [0, 0.05, 1], [0, 0.25, 0.25]),
  }));

  const nudge = values.rootParallax * 0.5;
  const rootTitleStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 1 - progress.value : Math.max(0, 1 - progress.value * 2),
    transform: [{ translateX: reduced ? 0 : -nudge * width.value * progress.value }],
  }));
  const detailTitleStyle = useAnimatedStyle(() => ({
    opacity: reduced ? progress.value : Math.max(0, progress.value * 2 - 1),
    transform: [{ translateX: reduced ? 0 : nudge * width.value * (1 - progress.value) }],
  }));

  return (
    <View style={styles.fill} onLayout={(e: LayoutChangeEvent) => { width.value = e.nativeEvent.layout.width; }}>
      <Animated.View style={[styles.fill, rootStyle]}>{root}</Animated.View>
      <Animated.View pointerEvents="none" style={[styles.fill, { backgroundColor: dimColor }, dimStyle]} />
      <Animated.View
        pointerEvents={pushed ? "auto" : "none"}
        style={[styles.fill, styles.detail, { backgroundColor: detailColor, shadowColor }, detailStyle]}
      >
        {detail}
        {pushed && (
          <GestureDetector gesture={edge}>
            <View style={styles.strip} />
          </GestureDetector>
        )}
      </Animated.View>
      {(rootTitle || detailTitle) && (
        <View pointerEvents="none" style={[styles.titles, { top: titleTop }]}>
          <Animated.View style={[styles.fill, styles.center, rootTitleStyle]}>{rootTitle}</Animated.View>
          <Animated.View style={[styles.fill, styles.center, detailTitleStyle]}>{detailTitle}</Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  detail: {
    borderTopLeftRadius: values.detailCornerDp,
    borderBottomLeftRadius: values.detailCornerDp,
    overflow: "hidden",
    shadowOffset: { width: -4, height: 0 },
    shadowRadius: 12,
    elevation: 12,
  },
  titles: { position: "absolute", left: 0, right: 0, height: 44 },
  center: { alignItems: "center", justifyContent: "center" },
  strip: { position: "absolute", left: 0, top: 0, bottom: 0, width: values.edgeSwipeStripDp },
});
