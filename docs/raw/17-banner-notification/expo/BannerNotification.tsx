// ESTIMATED values (ANIM-17): researched, not measured. Tune on device.
import { ReactNode, useEffect, useMemo, useRef } from "react";
import { BackHandler, StyleProp, ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type BannerNotificationProps = {
  visible: boolean;
  /** Called on auto-dismiss, swipe/flick up, or back button. Parent should set visible=false. */
  onDismiss: () => void;
  onPress?: () => void;
  /** Safe-area top inset in dp. */
  topInset?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

const enter = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const exit = springFromRatio(values.exitSpring.dampingRatio, values.exitSpring.stiffness);

export function BannerNotification({ visible, onDismiss, onPress, topInset = 0, style, children }: BannerNotificationProps) {
  const reduced = useReducedMotion();
  const hidden = -(values.heightDp + values.topMarginDp + topInset);
  const y = useSharedValue(hidden); // the single progress value (dp)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  const armTimer = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => dismissRef.current(), values.autoDismissMs);
  };
  const stopTimer = () => clearTimeout(timer.current);

  useEffect(() => {
    // new animation starts from the current y, so it is interruptible
    if (visible) {
      y.value = reduced ? withTiming(topInset + values.topMarginDp, calmTiming) : withSpring(topInset + values.topMarginDp, enter);
      armTimer();
      const sub = BackHandler.addEventListener("hardwareBackPress", () => (dismissRef.current(), true));
      return () => (sub.remove(), stopTimer());
    }
    y.value = reduced ? withTiming(hidden, calmTiming) : withSpring(hidden, exit);
  }, [visible, reduced, hidden, topInset]); // eslint-disable-line react-hooks/exhaustive-deps

  const rest = topInset + values.topMarginDp;
  const gesture = useMemo(() => {
  const pan = Gesture.Pan()
    .onBegin(() => {
      cancelAnimation(y);
      scheduleOnRN(stopTimer); // timer paused while finger down
    })
    .onUpdate((e) => {
      y.value = rest + (e.translationY > 0 ? e.translationY * values.pullDownResistance : e.translationY);
    })
    .onFinalize((e) => {
      const away = y.value < rest - values.swipeDismissDp || e.velocityY < -values.swipeFlingDpPerSec;
      if (away) {
        y.value = reduced ? withTiming(hidden, calmTiming) : withSpring(hidden, { ...exit, velocity: e.velocityY });
        scheduleOnRN(onDismiss);
      } else {
        y.value = reduced ? withTiming(rest, calmTiming) : withSpring(rest, { ...enter, velocity: e.velocityY });
        scheduleOnRN(armTimer);
      }
    });
  const tap = Gesture.Tap().onEnd((_e, ok) => {
    if (ok && onPress) scheduleOnRN(onPress);
  });
  return Gesture.Race(pan, tap);
  }, [reduced, hidden, rest, onDismiss, onPress]); // eslint-disable-line react-hooks/exhaustive-deps

  const animated = useAnimatedStyle(() => {
    const p = interpolate(y.value, [hidden, rest], [0, 1]);
    return { opacity: Math.min(1, Math.max(0, p / 0.4)), transform: [{ translateY: y.value }] };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        pointerEvents={visible ? "auto" : "none"}
        style={[
          { position: "absolute", top: 0, left: values.sideMarginDp, right: values.sideMarginDp, height: values.heightDp, borderRadius: values.cornerDp },
          style,
          animated,
        ]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
}
