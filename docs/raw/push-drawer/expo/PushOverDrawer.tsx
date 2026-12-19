import React, { useEffect } from "react";
import { BackHandler, Pressable, StyleSheet, View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

const pageSpring = springFromRatio(values.spring.dampingRatio, values.spring.stiffness);
const closeSpring = springFromRatio(values.closeSpring.dampingRatio, values.closeSpring.stiffness);
const itemSpring = springFromRatio(values.itemSpring.dampingRatio, values.itemSpring.stiffness);

export type PushOverDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Drawer content. Wrap the header (index 0) and each row (index 1..n) in <DrawerItem>. */
  drawer: React.ReactNode;
  /** The page that gets pushed over. */
  children: React.ReactNode;
  drawerColor?: string;
  pageColor?: string;
};

/** Lets <DrawerItem> know when the drawer is open. */
const OpenContext = React.createContext(false);

/** One drawer element (index 0 = header, 1.. = rows). Fades and slides in with a stagger when the drawer opens. */
export function DrawerItem({ index, children }: { index: number; children: React.ReactNode }) {
  const open = React.useContext(OpenContext);
  const reduced = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    if (open) {
      const delay = index === 0 ? values.headerDelayMs : values.itemStartDelayMs + values.itemStaggerMs * (index - 1);
      v.value = reduced ? withTiming(1, calmTiming) : withDelay(delay, withSpring(1, itemSpring));
    } else v.value = withTiming(0, { duration: values.closeItemFadeMs, easing: Easing.out(Easing.quad) });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, v.value)),
    transform: [{ translateX: -values.itemSlideDp * (1 - v.value) }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Push-over drawer. One progress value: 0 = page full screen, 1 = page pushed right and turned away (overshoots to about 1.09). */
export function PushOverDrawer({ open, onOpenChange, drawer, children, drawerColor = "#26222c", pageColor = "#f7f6f3" }: PushOverDrawerProps) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(open ? 1 : 0);
  const width = useSharedValue(1);
  const start = useSharedValue(0);

  const animateTo = (to: number, velocity = 0) => {
    "worklet";
    progress.value = reduced ? withTiming(to, calmTiming) : withSpring(to, { ...(to === 0 ? closeSpring : pageSpring), velocity });
  };
  useEffect(() => { animateTo(open ? 1 : 0); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (onOpenChange(false), true));
    return () => sub.remove();
  }, [open, onOpenChange]);

  // Drag follows the finger; travel = distance of the card's left edge (67% of the width). Edge-open and fling values are assumed.
  const makePan = (enabled: boolean) =>
    Gesture.Pan()
      .enabled(enabled)
      .activeOffsetX([-10, 10])
      .failOffsetY([-12, 12])
      .onBegin(() => { start.value = progress.value; progress.value = progress.value; })
      .onUpdate((e) => {
        progress.value = Math.min(1.1, Math.max(0, start.value + e.translationX / (values.cardLeftFraction * width.value)));
      })
      .onEnd((e) => {
        const close = e.velocityX < -values.dismiss.velocityDpPerSec || (progress.value < values.dismiss.fractionThreshold && e.velocityX < values.dismiss.velocityDpPerSec);
        scheduleOnRN(onOpenChange, !close);
        animateTo(close ? 0 : 1, e.velocityX / (values.cardLeftFraction * width.value));
      });
  const panCard = makePan(open);
  const panEdge = makePan(!open);

  const drawerBg = { backgroundColor: drawerColor };
  const cardStyle = useAnimatedStyle(() => {
    const q = progress.value;
    return {
      borderRadius: values.cardCornerDp * Math.min(1.1, Math.max(0, q)),
      shadowOpacity: values.shadowAlpha * Math.min(1, Math.max(0, q)),
      // translate, then perspective, rotate, scale: the same order as the measured fit
      transform: [
        { translateX: values.cardTranslateFraction * width.value * q },
        { perspective: values.cameraDistanceDp },
        { rotateY: `${-values.cardRotateYDeg * q}deg` }, // negative: the right edge comes towards the viewer (RN follows CSS)
        { scale: 1 + (values.cardScale - 1) * q },
      ],
    };
  });

  return (
    <OpenContext.Provider value={open}>
      <View style={[styles.fill, drawerBg]} onLayout={(e: LayoutChangeEvent) => { width.value = e.nativeEvent.layout.width; }}>
        <View style={[styles.fill, styles.drawer]}>{drawer}</View>
        <GestureDetector gesture={panCard}>
          <Animated.View style={[styles.fill, styles.card, { backgroundColor: pageColor }, cardStyle]}>
            {children}
            {/* While open the page is only a close target. */}
            {open ? <Pressable style={styles.fill} onPress={() => onOpenChange(false)} /> : null}
          </Animated.View>
        </GestureDetector>
        {!open ? (
          <GestureDetector gesture={panEdge}>
            <View style={styles.edge} />
          </GestureDetector>
        ) : null}
      </View>
    </OpenContext.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  drawer: { paddingTop: 72, paddingLeft: values.drawerPadStartDp },
  card: { overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 0 }, shadowRadius: values.shadowDp / 2, elevation: 12 },
  edge: { position: "absolute", left: 0, top: 0, bottom: 0, width: values.edgeOpenZoneDp },
});
