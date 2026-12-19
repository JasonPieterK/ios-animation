// MEASURED from a screen recording (TAB-03). One time-based spring grows the bar into the menu; row fades run on timers.
import React, { useEffect } from "react";
import { BackHandler, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, type SharedValue,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

const spring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);

/** progress: 0 = bar, 1 = menu (overshoots to about 1.09). rows: one fade value per menu row. */
export function useTabBarGrowsIntoMenu(rowCount = 4) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);
  const rows = Array.from({ length: rowCount }, () => useSharedValue(0)); // fixed length per mount
  const [isOpen, setOpen] = React.useState(false);
  const open = () => {
    setOpen(true);
    if (reduced) {
      progress.value = withTiming(1, calmTiming);
      rows.forEach((r) => (r.value = withTiming(1, calmTiming)));
      return;
    }
    progress.value = withSpring(1, spring);
    rows.forEach((r, i) => (r.value = withDelay(values.itemsStartMs + i * values.itemStaggerMs, withTiming(1, { duration: values.itemFadeMs, easing: Easing.out(Easing.quad) }))));
  };
  const close = () => {
    setOpen(false);
    rows.forEach((r) => (r.value = withTiming(0, { duration: 60, easing: Easing.out(Easing.quad) }))); // close timing not in the clip
    progress.value = reduced ? withTiming(0, calmTiming) : withSpring(0, spring);
  };
  useEffect(() => {
    if (!isOpen) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => { close(); return true; });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);
  return { progress, rows, isOpen, open, close, toggle: () => (isOpen ? close() : open()) };
}

export type TabBarGrowsIntoMenuProps = {
  progress: SharedValue<number>;
  rows: SharedValue<number>[];
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  /** Screen content width in dp. */
  width: number;
  /** Tab icons shown in the bar (they fade out first). */
  renderTabs: () => React.ReactNode;
  /** Menu row i. */
  renderRow: (i: number) => React.ReactNode;
  onRow?: (i: number) => void;
  sectionLabel?: string;
  surfaceColor?: string;
  fabColor?: string;
  bottomInset?: number;
};

function Row({ fade, onPress, children }: { fade: SharedValue<number>; onPress?: () => void; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => ({ opacity: fade.value }));
  return (
    <Animated.View style={[styles.row, style]}>
      <Pressable style={styles.rowPress} onPress={onPress}>{children}</Pressable>
    </Animated.View>
  );
}

export function TabBarGrowsIntoMenu({ progress, rows, isOpen, onToggle, onClose, width, renderTabs, renderRow, onRow, sectionLabel = "CREATE", surfaceColor = "#1e4c36", fabColor = "#e5583b", bottomInset = values.bottomInsetDp }: TabBarGrowsIntoMenuProps) {
  const barInset = values.barInsetDp, panelInset = values.panelInsetDp;
  const panelStyle = useAnimatedStyle(() => ({
    left: interpolate(progress.value, [0, 1], [barInset, panelInset]),
    right: interpolate(progress.value, [0, 1], [barInset, panelInset]),
    height: interpolate(progress.value, [0, 1], [values.barHeightDp, values.panelHeightDp]),
  }));
  const scrimStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, progress.value)) * values.scrimAlpha }));
  const tabsStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, 1 - (progress.value - 0.03) / 0.2)) }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (progress.value - 0.6) / 0.3)) }));
  const fabStyle = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, progress.value));
    const inset = values.fabInsetClosedDp + (values.fabInsetOpenDp - values.fabInsetClosedDp) * t;
    return { right: inset, bottom: inset, transform: [{ scale: 1 + (values.fabScaleOpen - 1) * t }] };
  });
  const glyphStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${values.fabRotateDeg * Math.min(1, Math.max(0, (progress.value - 0.55) / 0.4))}deg` }],
  }));
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Animated.View pointerEvents={isOpen ? "auto" : "none"} style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, scrimStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[styles.panel, { bottom: bottomInset, backgroundColor: surfaceColor }, panelStyle]}>
        {/* content is anchored to the panel top: it rides with the top edge, overshoot included */}
        <View style={styles.menu} pointerEvents={isOpen ? "auto" : "none"}>
          <Animated.Text style={[styles.label, labelStyle]}>{sectionLabel}</Animated.Text>
          {rows.map((fade, i) => (
            <Row key={i} fade={fade} onPress={() => onRow?.(i)}>{renderRow(i)}</Row>
          ))}
        </View>
        <Animated.View pointerEvents={isOpen ? "none" : "auto"} style={[styles.tabs, { right: values.fabDp + values.fabInsetClosedDp }, tabsStyle]}>{renderTabs()}</Animated.View>
        <Animated.View style={[styles.fab, { backgroundColor: fabColor }, fabStyle]}>
          <Pressable style={styles.fabPress} onPress={onToggle}>
            <Animated.View style={[styles.glyph, glyphStyle]}>
              <View style={styles.glyphH} />
              <View style={styles.glyphV} />
            </Animated.View>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { position: "absolute", borderRadius: values.cornerDp, overflow: "hidden" },
  menu: { position: "absolute", left: 20, right: 20, top: 18 },
  label: { fontSize: 10, letterSpacing: 1.5, color: "rgba(255,255,255,0.5)", marginBottom: 10 },
  row: { height: 69 },
  rowPress: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14 },
  tabs: { position: "absolute", left: 0, bottom: 0, height: values.barHeightDp, flexDirection: "row", justifyContent: "space-evenly", alignItems: "center" },
  fab: { position: "absolute", width: values.fabDp, height: values.fabDp, borderRadius: values.fabDp / 2 },
  fabPress: { flex: 1, alignItems: "center", justifyContent: "center" },
  glyph: { width: 18, height: 18, alignItems: "center", justifyContent: "center" },
  glyphH: { position: "absolute", width: 18, height: 2, backgroundColor: "#fff" },
  glyphV: { position: "absolute", width: 2, height: 18, backgroundColor: "#fff" },
});
