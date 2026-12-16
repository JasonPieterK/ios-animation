import { ReactNode, useEffect, useState } from "react";
import { BackHandler, LayoutChangeEvent, Pressable, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

export type SearchBarExpandProps = {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** Content of the collapsed round button (icon). */
  searchIcon?: ReactNode;
  /** Content of the field when expanded (e.g. a TextInput). Fades in late. */
  field?: ReactNode;
  /** Content of the X circle. */
  closeIcon?: ReactNode;
  /** Action pill on the right; slides out and fades while expanding. */
  action?: ReactNode;
  fieldStyle?: StyleProp<ViewStyle>;
  closeStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
};

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const clamp01 = (v: number) => {
  "worklet";
  return Math.min(1, Math.max(0, v));
};

// shortcut: keyboard avoidance is left to the host (KeyboardAvoidingView); only backgroundColor of fieldStyle is painted (no border/shadow on the animated pill).
export function SearchBarExpand({ expanded, onExpandedChange, searchIcon, field, closeIcon, action, fieldStyle, closeStyle, style }: SearchBarExpandProps) {
  const reduced = useReducedMotion();
  const p = useSharedValue(expanded ? 1 : 0); // the single progress value
  const [maxW, setMaxW] = useState(0); // final field width, measured once per layout

  useEffect(() => {
    p.value = reduced ? withTiming(expanded ? 1 : 0, calmTiming) : withSpring(expanded ? 1 : 0, spring);
  }, [expanded, reduced, p]);

  useEffect(() => {
    if (!expanded) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (onExpandedChange(false), true));
    return () => sub.remove();
  }, [expanded, onExpandedChange]);

  const onLayout = (e: LayoutChangeEvent) => {
    setMaxW(e.nativeEvent.layout.width - values.circleDp - values.gapDp);
  };

  const c = values.circleDp;
  const bg = StyleSheet.flatten(fieldStyle)?.backgroundColor;
  // pill = fixed left cap + fixed-radius right cap (translateX) + rectangle between (scaleX): corners never distort
  const rightCap = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(p.value, [0, 1], [0, Math.max(0, maxW - c)]) }] }));
  const middle = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0.0001, interpolate(p.value, [0, 1], [0, 1])) }] }));
  const fieldTextAnim = useAnimatedStyle(() => ({ opacity: clamp01((p.value - values.fieldTextFadeStart) / (1 - values.fieldTextFadeStart)) }));
  const iconAnim = useAnimatedStyle(() => ({ opacity: 1 - clamp01(p.value / values.fieldTextFadeStart) }));
  const closeAnim = useAnimatedStyle(() => ({
    opacity: clamp01(p.value),
    transform: reduced ? [] : [{ scale: interpolate(p.value, [0, 1], [values.xStartScale, 1], "clamp") }],
  }));
  const pillAnim = useAnimatedStyle(() => ({
    opacity: 1 - clamp01(p.value / values.pillFadeStart),
    transform: reduced ? [] : [{ translateX: interpolate(p.value, [0, 1], [0, values.pillSlideDp], "clamp") }],
  }));

  return (
    <View onLayout={onLayout} style={[{ flexDirection: "row", alignItems: "center", height: values.circleDp }, style]}>
      <View style={{ width: c, height: c }}>
        <View style={{ position: "absolute", left: 0, top: 0, width: maxW, height: c }}>
          <View style={{ position: "absolute", width: c, height: c, borderRadius: c / 2, backgroundColor: bg }} />
          <Animated.View style={[{ position: "absolute", left: c / 2, width: Math.max(0, maxW - c), height: c, backgroundColor: bg, transformOrigin: "left center" }, middle]} />
          <Animated.View style={[{ position: "absolute", width: c, height: c, borderRadius: c / 2, backgroundColor: bg }, rightCap]} />
          <Pressable disabled={expanded} onPress={() => onExpandedChange(true)} style={{ width: expanded ? maxW : c, height: c, justifyContent: "center" }}>
            <Animated.View style={[{ position: "absolute", left: 0, width: c, height: c, alignItems: "center", justifyContent: "center" }, iconAnim]}>
              {searchIcon}
            </Animated.View>
            <Animated.View pointerEvents={expanded ? "auto" : "none"} style={[{ width: maxW, height: c, justifyContent: "center", paddingLeft: c }, fieldTextAnim]}>
              {field}
            </Animated.View>
          </Pressable>
        </View>
      </View>
      <Animated.View
        pointerEvents={expanded ? "auto" : "none"}
        style={[{ position: "absolute", right: 0, width: values.circleDp, height: values.circleDp, borderRadius: values.circleDp / 2, alignItems: "center", justifyContent: "center" }, closeStyle, closeAnim]}
      >
        <Pressable onPress={() => onExpandedChange(false)} style={{ flex: 1, alignSelf: "stretch", alignItems: "center", justifyContent: "center" }}>
          {closeIcon}
        </Pressable>
      </Animated.View>
      <Animated.View pointerEvents={expanded ? "none" : "auto"} style={[{ position: "absolute", right: 0 }, pillAnim]}>
        {action}
      </Animated.View>
    </View>
  );
}
