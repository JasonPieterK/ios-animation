// ESTIMATED values (ANIM-11): researched, not measured. Tune on device.
import { ReactNode, useEffect, useRef } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { Gesture, GestureDetector, ScrollView } from "react-native-gesture-handler";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, useAnimatedRef, useScrollOffset, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type PullToRefreshProps = {
  refreshing: boolean;
  onRefresh: () => void;
  spinnerColor?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

// shortcut: spinner is a 3/4 border ring (arc grows via rotation+alpha, not a true sweep), upgrade to SVG arc if needed.
export function PullToRefresh({ refreshing, onRefresh, spinnerColor = "#000", style, children }: PullToRefreshProps) {
  const reduced = useReducedMotion();
  const pull = useSharedValue(0); // the single progress value (dp offset)
  const spin = useSharedValue(0);
  const scrollRef = useAnimatedRef<any>();
  const scrollY = useScrollOffset(scrollRef); // UI-thread scroll offset
  const startedAt = useRef(0);
  const settle = (to: number, velocity = 0, delay = 0) => {
    "worklet";
    const anim = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...spring, velocity });
    pull.value = delay ? withDelay(delay, anim) : anim;
  };

  useEffect(() => {
    if (refreshing) {
      startedAt.current = Date.now();
      settle(values.holdOffsetDp);
      spin.value = 0;
      spin.value = withRepeat(withTiming(360, { duration: values.spinnerPeriodMs, easing: Easing.linear }), -1);
    } else {
      cancelAnimation(spin);
      settle(0, 0, Math.max(0, values.minRefreshMs - (Date.now() - startedAt.current)) * Number(startedAt.current > 0));
    }
  }, [refreshing]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = Gesture.Pan()
    .activeOffsetY(8)
    .simultaneousWithExternalGesture(scrollRef) // pan runs alongside the native scroll, so mid-list drags still scroll
    .onBegin(() => cancelAnimation(pull))
    .onChange((e) => {
      if (scrollY.value > 0 && pull.value <= 0) return;
      pull.value = Math.min(values.maxPullDp, Math.max(0, pull.value + e.changeY * values.dragResistance));
    })
    .onFinalize((e) => {
      if (pull.value <= 0) return;
      if (pull.value >= values.thresholdDp && !refreshing) {
        settle(values.holdOffsetDp, e.velocityY);
        scheduleOnRN(onRefresh);
      } else settle(refreshing ? values.holdOffsetDp : 0, e.velocityY);
    });

  const content = useAnimatedStyle(() => ({ transform: [{ translateY: pull.value }] }));
  const spinner = useAnimatedStyle(() => {
    const t = Math.min(1, pull.value / values.thresholdDp);
    return {
      opacity: refreshing ? 1 : t,
      transform: [{ translateY: pull.value / 2 - values.spinnerDp / 2 }, { rotate: `${refreshing ? spin.value : t * 270}deg` }],
    };
  });

  return (
    <View style={[{ flex: 1 }, style]}>
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", alignSelf: "center", width: values.spinnerDp, height: values.spinnerDp, borderRadius: values.spinnerDp / 2 },
          { borderWidth: values.spinnerStrokeDp, borderColor: spinnerColor, borderTopColor: "transparent" },
          spinner,
        ]}
      />
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ flex: 1 }, content]}>
          <ScrollView ref={scrollRef} bounces={false} overScrollMode="never">
            {children}
          </ScrollView>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
