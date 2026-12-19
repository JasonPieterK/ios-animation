// MEASURED from a screen recording (SRC-02). The field follows the keyboard; blur and dim follow the keyboard progress.
import React, { useEffect, useState } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View, type KeyboardEvent } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

export type SearchResult = { id: string; title: string; detail?: string };

export type SearchAtBottomProps = {
  query: string;
  onQueryChange: (q: string) => void;
  /** Best match first. The best match is drawn nearest the field. */
  results: SearchResult[];
  onResult: (r: SearchResult) => void;
  /** The page. It is blurred and dimmed while the keyboard is up. */
  children: React.ReactNode;
  placeholder?: string;
  fieldColor?: string;
  rowColor?: string;
  /** Turn off when expo-blur is not available: only the dim stays. */
  blur?: boolean;
};

export function SearchAtBottom({ query, onQueryChange, results, onResult, children, placeholder = "Search", fieldColor = "#fff", rowColor = "#fff", blur = true }: SearchAtBottomProps) {
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const kb = useSharedValue(0);       // keyboard height in dp, follows the real keyboard
  const progress = useSharedValue(0); // 0..1, drives blur + scrim (same curve as the field)

  useEffect(() => {
    const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const move = (to: number, h: number) => {
      kb.value = reduced ? withTiming(h, calmTiming) : withSpring(h, spring);
      progress.value = reduced ? withTiming(to, calmTiming) : to ? withSpring(to, spring) : withTiming(0, { duration: values.closeTweenMs, easing: Easing.out(Easing.quad) });
    };
    const a = Keyboard.addListener(showEvt, (e: KeyboardEvent) => move(1, e.endCoordinates.height));
    const b = Keyboard.addListener(hideEvt, () => { kb.value = withTiming(0, { duration: values.closeTweenMs, easing: Easing.out(Easing.quad) }); move(0, 0); });
    return () => { a.remove(); b.remove(); };
  }, [reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  // field bottom inset = max(rest, keyboard + 2 dp): it starts moving once the keyboard reaches it
  const dock = useAnimatedStyle(() => ({ bottom: Math.max(values.restBottomInsetDp, kb.value + values.gapAboveKeyboardDp) }));
  const blurProps = useAnimatedProps(() => ({ intensity: Math.max(1, progress.value * values.blurDp * 4) }));
  const blurStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, progress.value) }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, progress.value) * values.scrimAlpha }));
  const shown = focused ? results.slice(0, values.maxResults) : [];

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={StyleSheet.absoluteFill}>{children}</View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, blurStyle]}>
        {blur && <AnimatedBlur animatedProps={blurProps} tint="default" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />}
      </Animated.View>
      <Animated.View pointerEvents={focused ? "auto" : "none"} style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => Keyboard.dismiss()} />
      </Animated.View>
      <Animated.View pointerEvents="box-none" style={[styles.dock, dock]}>
        {shown.length > 0 && (
          <View style={styles.rows}>
            {/* best match nearest the field = last child */}
            {[...shown].reverse().map((r, rev) => (
              <Row key={r.id} order={shown.length - 1 - rev} color={rowColor} item={r} onPress={() => onResult(r)} />
            ))}
          </View>
        )}
        <View style={[styles.field, { backgroundColor: fieldColor }]}>
          <TextInput
            value={query}
            onChangeText={onQueryChange}
            placeholder={placeholder}
            placeholderTextColor="#999"
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={styles.input}
            returnKeyType="search"
          />
        </View>
      </Animated.View>
    </View>
  );
}

/** Fades in over 70 ms while rising 20 dp (130 ms ease-out). Rows added together are staggered 90 ms. */
function Row({ item, order, color, onPress }: { item: SearchResult; order: number; color: string; onPress: () => void }) {
  const reduced = useReducedMotion();
  const alpha = useSharedValue(0);
  const rise = useSharedValue(1);
  useEffect(() => {
    const delay = order * values.rowStaggerMs;
    alpha.value = withDelay(delay, withTiming(1, reduced ? calmTiming : { duration: values.rowFadeMs, easing: Easing.out(Easing.quad) }));
    rise.value = reduced ? 0 : withDelay(delay, withTiming(0, { duration: values.rowRiseMs, easing: Easing.bezier(0, 0, 0.2, 1) }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const style = useAnimatedStyle(() => ({ opacity: alpha.value, transform: [{ translateY: rise.value * values.rowRiseDp }] }));
  return (
    <Animated.View style={style}>
      <Pressable onPress={onPress} style={[styles.row, { backgroundColor: color }]}>
        <Text style={{ fontSize: 15, color: "#222" }}>{item.title}</Text>
        {item.detail ? <Text style={{ fontSize: 12, color: "#888" }}>{item.detail}</Text> : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dock: { position: "absolute", left: 0, right: 0 },
  rows: { paddingHorizontal: values.resultSideInsetDp, gap: values.resultGapDp, marginBottom: values.resultToFieldDp },
  row: { height: values.resultRowDp, borderRadius: values.resultCornerDp, paddingHorizontal: 16, justifyContent: "center" },
  field: { marginHorizontal: values.sideInsetDp, height: values.fieldHeightDp, borderRadius: values.fieldHeightDp / 2, paddingHorizontal: 20, justifyContent: "center" },
  input: { fontSize: 16, color: "#222", padding: 0 },
});
