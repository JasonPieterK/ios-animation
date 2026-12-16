import React, { useCallback, useEffect, useState } from "react";
import { BackHandler, type LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type ContextMenuMorphProps = {
  visible: boolean;
  onRequestClose: () => void;
  children?: React.ReactNode;
  surfaceColor?: string;
  /** Distance from the top-right of the parent to the anchor corner. */
  top?: number;
  right?: number;
};

const spring = springFromRatio(values.openSpring.dampingRatio, values.openSpring.stiffness);

/** Render inside a full-screen parent. Grows from its top-right corner. */
export function ContextMenuMorph({
  visible,
  onRequestClose,
  children,
  surfaceColor = "transparent",
  top = 56,
  right = 16,
}: ContextMenuMorphProps) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const p = useSharedValue(0);
  const menuH = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      p.value = reduced ? withTiming(1, calmTiming) : withSpring(1, spring); // inherits current value/velocity
    } else {
      p.value = withTiming(
        0,
        reduced ? calmTiming : { duration: values.closeTweenMs, easing: Easing.in(Easing.quad) },
        (done) => done && runOnJS(setMounted)(false),
      );
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!visible) return;
    const s = BackHandler.addEventListener("hardwareBackPress", () => (onRequestClose(), true));
    return () => s.remove();
  }, [visible, onRequestClose]);

  // Origin = top-right: scale about centre, then shift so the top-right corner stays put.
  const menuStyle = useAnimatedStyle(() => {
    const s = reduced ? 1 : interpolate(p.value, [0, 1], [values.startScale, 1]);
    const dx = (values.widthDp * (1 - s)) / 2;
    const dy = -(menuH.value * (1 - s)) / 2;
    return {
      opacity: Math.min(1, p.value / 0.4),
      transform: [{ translateX: dx }, { translateY: dy }, { scale: s }],
    };
  });
  const contentStyle = useAnimatedStyle(() => {
    const c = reduced ? 1 : interpolate(p.value, [0, 1], [values.contentStartScale, 1]);
    // shortcut: no blur (RN has no cheap animated blur); add expo-blur if wanted
    return { transform: [{ translateX: (values.widthDp * (1 - c)) / 2 }, { translateY: -(menuH.value * (1 - c)) / 2 }, { scale: c }] };
  });

  const onLayout = useCallback((e: LayoutChangeEvent) => { menuH.value = e.nativeEvent.layout.height; }, [menuH]);
  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onRequestClose} />
      <Animated.View
        onLayout={onLayout}
        style={[
          {
            position: "absolute",
            top,
            right,
            width: values.widthDp,
            borderRadius: values.cornerDp,
            backgroundColor: surfaceColor,
            overflow: "hidden",
          },
          menuStyle,
        ]}
      >
        <Animated.View style={contentStyle}>{children}</Animated.View>
      </Animated.View>
    </View>
  );
}
