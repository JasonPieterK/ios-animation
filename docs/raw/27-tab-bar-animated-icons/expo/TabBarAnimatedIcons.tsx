// MEASURED from a screen recording (TAB-05). Time-based tween per tapped tab (0.8 s), one time value drives the icon + burst.
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing, cancelAnimation, interpolateColor, useAnimatedStyle, useSharedValue, withTiming, type SharedValue,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { values } from "./values";

export type IconStyle = "drop" | "leaf" | "pop";
const v = values;
const seg = (ms: number, start: number, dur: number) => {
  "worklet";
  return Math.min(1, Math.max(0, (ms - start) / dur));
};
const easeOut = (t: number) => { "worklet"; return 1 - (1 - t) * (1 - t); };
const easeIn = (t: number) => { "worklet"; return t * t; };

/** Pure function: ms since the tap -> icon pose. */
export function iconPose(style: IconStyle, ms: number) {
  "worklet";
  if (style === "drop") {
    const up = easeOut(seg(ms, 0, v.liftMs));
    const fallT = seg(ms, v.fallStartMs, v.fallMs);
    return { lift: -v.liftDp * (up - easeIn(fallT)), fill: seg(ms, v.fillStartMs, v.fillMs), scale: 1 + 0.12 * Math.sin(Math.PI * fallT), rotation: 0 };
  }
  if (style === "leaf") {
    const pop = easeOut(seg(ms, 0, v.leafPopMs));
    const settle = easeOut(seg(ms, v.leafPopMs, v.leafSettleMs));
    return { lift: 0, fill: seg(ms, 0, v.leafFillMs), scale: 1 + (v.leafScalePeak - 1) * (pop - settle), rotation: -v.leafRotateDeg * (1 - easeOut(seg(ms, 0, v.leafPopMs + v.leafSettleMs))) };
  }
  const pop = easeOut(seg(ms, 0, 120)); const settle = easeOut(seg(ms, 120, 160)); // guessed
  return { lift: 0, fill: 1, scale: 1 + 0.2 * (pop - settle), rotation: 0 };
}

function Dot({ ms, style, k, tint }: { ms: SharedValue<number>; style: IconStyle; k: number; tint: string }) {
  const st = useAnimatedStyle(() => {
    const d = style === "drop" ? seg(ms.value, v.ringStartMs, v.dotsMs) : seg(ms.value, v.leafFillMs, v.leafSpeckMs);
    const live = d > 0 && d < 1;
    if (style === "drop") {
      const a = ((200 + k * (140 / (v.dotCount - 1))) * Math.PI) / 180;
      const r = v.dotStartRadiusDp + (v.dotEndRadiusDp - v.dotStartRadiusDp) * easeOut(d);
      return { opacity: live ? 1 - easeIn(d) : 0, transform: [{ translateX: Math.cos(a) * r }, { translateY: Math.sin(a) * r }, { scale: 1 - 0.5 * d }] };
    }
    return { opacity: live ? 0.8 * (1 - d) : 0, transform: [{ translateX: -14 + k * 22 - d * 6 * (1 - k) }, { translateY: -(12 + v.leafSpeckRiseDp * easeOut(d)) }] };
  });
  const size = style === "drop" ? v.dotSizeDp : 6;
  return <Animated.View style={[{ position: "absolute", width: size, height: size, borderRadius: size / 2, backgroundColor: tint }, st]} />;
}

function Ring({ ms, tint }: { ms: SharedValue<number>; tint: string }) {
  const st = useAnimatedStyle(() => {
    const r = seg(ms.value, v.ringStartMs, v.ringMs);
    const rad = v.ringStartRadiusDp + (v.ringEndRadiusDp - v.ringStartRadiusDp) * easeOut(r);
    return { opacity: r > 0 && r < 1 ? 0.5 * (1 - r) : 0, width: rad * 2, height: rad * 2, borderRadius: rad };
  });
  return <Animated.View style={[{ position: "absolute", borderWidth: 2, borderColor: tint }, st]} />;
}

export type TabBarAnimatedIconsProps = {
  labels: string[];
  selected: number;
  onSelect: (i: number) => void;
  styles?: IconStyle[];
  tints?: string[];
  barColor?: string;
  idleColor?: string;
  /** Draw the app's own icon; apply `iconStyle` to the wrapper and use `fill` (0..1) to crossfade outline -> solid. */
  renderIcon?: (i: number, fill: SharedValue<number>, tint: string) => React.ReactNode;
};

function Tab({ i, label, isSel, style, tint, idleColor, onPress, ms, renderIcon }: {
  i: number; label: string; isSel: boolean; style: IconStyle; tint: string; idleColor: string; onPress: () => void;
  ms: SharedValue<number>; renderIcon?: TabBarAnimatedIconsProps["renderIcon"];
}) {
  const fill = useSharedValue(0);
  const iconStyle = useAnimatedStyle(() => {
    if (!isSel) { fill.value = 0; return { transform: [] }; }
    const p = iconPose(style, ms.value);
    fill.value = p.fill;
    return { transform: [{ translateY: p.lift }, { scale: p.scale }, { rotate: `${p.rotation}deg` }] };
  });
  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(isSel ? seg(ms.value, 0, v.labelFadeMs) : 0, [0, 1], [idleColor, tint]),
  }));
  return (
    <Pressable style={styles.tab} onPress={onPress}>
      <View style={styles.iconBox}>
        {isSel && style === "drop" && <Ring ms={ms} tint={tint} />}
        {isSel && style === "drop" && Array.from({ length: v.dotCount }, (_, k) => <Dot key={k} ms={ms} style="drop" k={k} tint={tint} />)}
        {isSel && style === "leaf" && Array.from({ length: v.leafSpecks }, (_, k) => <Dot key={k} ms={ms} style="leaf" k={k} tint={tint} />)}
        <Animated.View style={iconStyle}>
          {renderIcon ? renderIcon(i, fill, tint) : <View style={{ width: v.iconDp - 8, height: v.iconDp - 8, borderRadius: 8, backgroundColor: isSel ? tint : idleColor }} />}
        </Animated.View>
      </View>
      <Animated.Text style={[styles.label, isSel && { fontWeight: "600" }, labelStyle]}>{label}</Animated.Text>
    </Pressable>
  );
}

export function TabBarAnimatedIcons({
  labels, selected, onSelect, styles: iconStyles, renderIcon,
  tints = ["#3f8f4f", "#3e8ed0", "#8a5cc0", "#c0773e"], barColor = "rgba(255,255,255,0.95)", idleColor = "#8a8a8a",
}: TabBarAnimatedIconsProps) {
  const reduced = useReducedMotion();
  const ms = useSharedValue<number>(v.totalMs); // ms since the last tap
  const press = (i: number) => {
    onSelect(i);
    cancelAnimation(ms);
    if (reduced) { ms.value = 0; ms.value = withTiming(v.totalMs, calmTiming); return; } // no burst, only the label colour changes
    ms.value = 0;
    ms.value = withTiming(v.totalMs, { duration: v.totalMs, easing: Easing.linear });
  };
  return (
    <View style={[styles.bar, { backgroundColor: barColor }]}>
      {labels.map((label, i) => (
        <Tab key={i} i={i} label={label} isSel={i === selected} style={(iconStyles ?? [])[i] ?? (["leaf", "drop", "pop", "pop"] as IconStyle[])[i % 4]}
          tint={tints[i % tints.length]} idleColor={idleColor} onPress={() => press(i)} ms={ms} renderIcon={renderIcon} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: "absolute", left: v.barInsetDp, right: v.barInsetDp, bottom: v.barBottomDp, height: v.barHeightDp, borderRadius: v.barHeightDp / 2, flexDirection: "row", alignItems: "center" },
  tab: { flex: 1, height: "100%", alignItems: "center", justifyContent: "center", gap: 4 },
  iconBox: { width: v.iconDp, height: v.iconDp, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 11, color: "#8a8a8a" },
});
