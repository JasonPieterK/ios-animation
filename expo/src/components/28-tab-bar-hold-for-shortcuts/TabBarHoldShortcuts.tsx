// MEASURED from a screen recording (TAB-06). Long press (time-based) -> ring fill, blur+dim tween, card spring.
import React, { useEffect, useState } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, cancelAnimation, type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const AnimatedBlur = Animated.createAnimatedComponent(BlurView);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type ShortcutItem = { title: string; subtitle?: string };

export type TabBarHoldShortcutsProps = {
  /** Screen width in dp. */
  width: number;
  count: number;
  selected: number;
  onSelect: (i: number) => void;
  renderTab: (i: number, selected: boolean) => React.ReactNode;
  /** Shortcuts for a tab; an empty list means the tab has no hold menu. */
  shortcuts: (tab: number) => ShortcutItem[];
  onShortcut: (tab: number, index: number) => void;
  /** The page. It is blurred and dimmed while the card is open. */
  children: React.ReactNode;
  barColor?: string;
  cardColor?: string;
  ringColor?: string;
  /** Turn off when expo-blur is not available: only the dim stays. */
  blur?: boolean;
};

export function TabBarHoldShortcuts({
  width, count, selected, onSelect, renderTab, shortcuts, onShortcut, children,
  barColor = "rgba(255,255,255,0.95)", cardColor = "rgba(255,255,255,0.97)", ringColor = "#c98a2b", blur = true,
}: TabBarHoldShortcutsProps) {
  const reduced = useReducedMotion();
  const [menuTab, setMenuTab] = useState<number | null>(null);
  const [shownTab, setShownTab] = useState(0);
  const [pressed, setPressed] = useState<number | null>(null);
  const ring = useSharedValue(0);
  const open = useSharedValue(0); // card progress (spring, overshoots)
  const dim = useSharedValue(0);  // blur + scrim (tween)

  useEffect(() => {
    if (menuTab !== null) {
      setShownTab(menuTab);
      dim.value = withTiming(1, reduced ? calmTiming : { duration: values.blurDimMs, easing: Easing.out(Easing.quad) });
      open.value = reduced ? withTiming(1, calmTiming) : withSpring(1, spring);
    } else {
      dim.value = withTiming(0, reduced ? calmTiming : { duration: values.blurDimMs, easing: Easing.out(Easing.quad) });
      open.value = withTiming(0, reduced ? calmTiming : { duration: values.closeTweenMs, easing: Easing.out(Easing.quad) });
    }
  }, [menuTab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (menuTab === null) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { setMenuTab(null); return true; });
    return () => sub.remove();
  }, [menuTab]);

  const barW = width - values.barSideInsetDp * 2;
  const cellW = barW / count;
  const ringR = (values.ringDp - values.ringStrokeDp) / 2;
  const circ = 2 * Math.PI * ringR;

  const pressIn = (i: number) => {
    setPressed(i);
    ring.value = 0;
    ring.value = withDelay(values.ringStartMs, withTiming(1, { duration: values.ringFillMs, easing: Easing.out(Easing.quad) }));
  };
  const pressOut = () => { setPressed(null); cancelAnimation(ring); ring.value = 0; };

  const blurProps = useAnimatedProps(() => ({ intensity: Math.max(1, dim.value * values.blurDp * 4) }));
  const blurStyle = useAnimatedStyle(() => ({ opacity: dim.value }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: dim.value * values.scrimAlpha }));
  const ringProps = useAnimatedProps(() => ({ strokeDashoffset: circ * (1 - (menuTab !== null ? 1 : ring.value)) }));
  const ringStyle = useAnimatedStyle(() => {
    const sc = 1 + (values.ringExitScale - 1) * (menuTab !== null ? dim.value : 0);
    return { opacity: menuTab !== null ? 1 - dim.value : 1, transform: [{ scale: sc }, { rotate: "-90deg" }] };
  });

  const tabCenter = values.barSideInsetDp + cellW * (shownTab + 0.5);
  const left = Math.min(Math.max(tabCenter - values.menuShiftLeftOfTabDp - values.menuWidthDp / 2, values.menuEdgeInsetDp), width - values.menuEdgeInsetDp - values.menuWidthDp);
  const cardStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, open.value)),
    transform: [
      // scale about a point below the card's bottom edge: move origin, scale, move back
      { translateY: values.menuHeightDp / 2 + values.menuOriginBelowBottomDp },
      { scale: values.menuStartScale + (1 - values.menuStartScale) * open.value },
      { translateY: -(values.menuHeightDp / 2 + values.menuOriginBelowBottomDp) },
    ],
  }));
  const items = shortcuts(shownTab).slice(0, 4);

  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={StyleSheet.absoluteFill}>{children}</View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, blurStyle]}>
        {blur && <AnimatedBlur animatedProps={blurProps} tint="default" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />}
      </Animated.View>
      <Animated.View pointerEvents={menuTab !== null ? "auto" : "none"} style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuTab(null)} />
      </Animated.View>

      <View style={[styles.bar, { left: values.barSideInsetDp, bottom: values.barBottomInsetDp, width: barW, backgroundColor: barColor }]}>
        {Array.from({ length: count }, (_, i) => {
          const active = pressed === i || menuTab === i;
          return (
            <Pressable
              key={i}
              style={styles.tab}
              delayLongPress={values.longPressMs}
              onPressIn={() => menuTab === null && pressIn(i)}
              onPressOut={pressOut}
              onLongPress={() => { if (menuTab === null && shortcuts(i).length) setMenuTab(i); else onSelect(i); }}
              onPress={() => onSelect(i)}
            >
              {active && <View style={styles.circle} />}
              {active && (
                <Animated.View pointerEvents="none" style={[styles.ring, ringStyle]}>
                  <Svg width={values.ringDp} height={values.ringDp}>
                    <AnimatedCircle cx={values.ringDp / 2} cy={values.ringDp / 2} r={ringR} stroke={ringColor} strokeWidth={values.ringStrokeDp} fill="none" strokeDasharray={circ} animatedProps={ringProps} />
                  </Svg>
                </Animated.View>
              )}
              {renderTab(i, i === selected)}
            </Pressable>
          );
        })}
      </View>

      <Animated.View
          pointerEvents={menuTab !== null ? "auto" : "none"}
          style={[styles.card, { left, bottom: values.barBottomInsetDp + values.barHeightDp + values.menuGapAboveBarDp, backgroundColor: cardColor }, cardStyle]}
        >
          {items.map((it, idx) => (
            <ShortcutRow key={idx} idx={idx} open={open} item={it} onPress={() => { onShortcut(shownTab, idx); setMenuTab(null); }} />
          ))}
      </Animated.View>
    </View>
  );
}

function ShortcutRow({ idx, open, item, onPress }: { idx: number; open: SharedValue<number>; item: ShortcutItem; onPress: () => void }) {
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, (open.value - (values.rowFadeStartProgress + values.rowStaggerProgress * idx)) / values.rowFadeProgress)),
  }));
  return (
    <Animated.View style={style}>
      <Pressable onPress={onPress} style={styles.row}>
        <View style={styles.rowIcon} />
        <View>
          <Text style={{ fontSize: 15, color: "#222" }}>{item.title}</Text>
          {item.subtitle ? <Text style={{ fontSize: 12, color: "#888" }}>{item.subtitle}</Text> : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", height: values.barHeightDp, borderRadius: values.barHeightDp / 2, flexDirection: "row", overflow: "hidden" },
  tab: { flex: 1, alignItems: "center", justifyContent: "center" },
  circle: { position: "absolute", width: values.pressCircleDp, height: values.pressCircleDp, borderRadius: values.pressCircleDp / 2, backgroundColor: "rgba(255,255,255,0.9)" },
  ring: { position: "absolute", width: values.ringDp, height: values.ringDp },
  card: { position: "absolute", width: values.menuWidthDp, height: values.menuHeightDp, borderRadius: values.menuCornerDp, paddingVertical: values.menuPadDp, overflow: "hidden" },
  row: { height: values.menuRowDp, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  rowIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: "rgba(0,0,0,0.13)" },
});
