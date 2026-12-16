// ESTIMATED values (ANIM-14): researched, not measured. Tune on device.
import React, { useMemo } from "react";
import { type LayoutChangeEvent, StyleSheet, type StyleProp, type ViewStyle, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  type AnimatedRef,
  useAnimatedRef,
  useAnimatedProps,
  useAnimatedScrollHandler,
  scrollTo,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { calmTiming, useReducedMotion } from "../../reducedMotion";
import { springFromRatio } from "../../springFromRatio";
import { values } from "./values";

/** Props to spread on any Animated scrollable (Animated.ScrollView / Animated.FlatList / ...). */
export interface ScrollableProps {
  ref: AnimatedRef<any>;
  /** Drives scrollEnabled: native scroll is off while the pan owns movement. */
  animatedProps: any;
  onScroll: any;
  onLayout: (e: LayoutChangeEvent) => void;
  onContentSizeChange: (w: number, h: number) => void;
  scrollEventThrottle: number;
  bounces: boolean;
  overScrollMode: "never";
  showsVerticalScrollIndicator: boolean;
}

export interface RubberBandScrollProps {
  /** Use the faster deceleration rate. */
  fast?: boolean;
  /** Scroll indicator colour. */
  indicatorColor?: string;
  /** Render your own scrollable (e.g. Animated.FlatList) with the given props; default is Animated.ScrollView of `children`. */
  renderScrollable?: (p: ScrollableProps) => React.ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const MIN_THUMB = 24;

/** Raw distance x past the edge -> displayed offset (d = view length). */
function rubberBand(x: number, d: number) {
  "worklet";
  return x <= 0 || d <= 0 ? 0 : (1 - 1 / ((x * values.rubberCoefficient) / d + 1)) * d;
}

// One owner at a time: native scroll until the pan activates at an edge; while it owns movement scrollEnabled=false (animatedProps), handed back on finalize.
// Our pan only activates at an edge and moves the whole scrollable (viewport) by the rubber-band curve.
// Platform overscroll is disabled (bounces=false). When the pan crosses back inside the edge it keeps going: the remaining drag delta drives scrollTo, no lift needed.
export function RubberBandScroll({ fast = false, indicatorColor = "rgba(128,128,128,0.6)", renderScrollable, style, children }: RubberBandScrollProps) {
  const reduced = useReducedMotion();
  const ref = useAnimatedRef<any>();
  const y = useSharedValue(0); // native scroll offset
  const pull = useSharedValue(0); // raw px past edge: >0 top, <0 bottom
  const viewH = useSharedValue(1);
  const contentH = useSharedValue(1);
  const lastY = useSharedValue(0);
  const startY = useSharedValue(0);
  const panning = useSharedValue(false);
  const bar = useSharedValue(0);
  const animatedProps = useAnimatedProps(() => ({ scrollEnabled: !panning.value }));
  const prevY = useSharedValue(0);
  const prevT = useSharedValue(0);
  const rate = fast ? values.decelerationFast : values.decelerationNormal;
  const spring = useMemo(() => springFromRatio(values.spring.dampingRatio, values.spring.stiffness), []);

  const settle = (vel: number) => {
    "worklet";
    pull.value = reduced ? withTiming(0, calmTiming) : withSpring(0, { ...spring, velocity: vel });
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const cy = e.contentOffset.y;
      const t = Date.now();
      const max = Math.max(0, contentH.value - viewH.value);
      const dt = t - prevT.value;
      const v = dt > 0 && dt < 100 ? ((cy - prevY.value) / dt) * 1000 : 0; // px/s, + = scrolling down
      const hitTop = cy <= 0 && prevY.value > 0 && v < 0;
      const hitBottom = cy >= max && prevY.value < max && v > 0;
      prevY.value = cy; prevT.value = t; y.value = cy;
      bar.value = 1;
      bar.value = withDelay(700, withTiming(0, { duration: 300 }));
      // momentum reached an edge: leftover velocity pushes through the curve, then springs back
      if (!reduced && !panning.value && (hitTop || hitBottom) && Math.abs(v) > values.stopVelocityDpPerSec) {
        const sign = hitTop ? 1 : -1; // pull sign
        pull.value = 0;
        pull.value = withDecay({ velocity: sign * Math.abs(v) * 0.5, deceleration: rate }, () => { settle(0); });
      }
    },
    onBeginDrag: () => { if (!panning.value) cancelAnimation(pull); },
  });

  const pan = useMemo(() => Gesture.Pan()
    .manualActivation(true)
    .onTouchesDown((e) => { startY.value = e.allTouches[0]?.absoluteY ?? 0; })
    .onTouchesMove((e, mgr) => {
      const dy = (e.allTouches[0]?.absoluteY ?? 0) - startY.value;
      const max = Math.max(0, contentH.value - viewH.value);
      const out = (y.value <= 0 && dy > 0) || (y.value >= max && dy < 0) || pull.value !== 0;
      if (Math.abs(dy) > 4) out ? mgr.activate() : mgr.fail();
    })
    .onBegin(() => { cancelAnimation(pull); lastY.value = 0; })
    .onStart((e) => { panning.value = true; lastY.value = e.translationY; })
    .onUpdate((e) => {
      const dy = e.translationY - lastY.value;
      lastY.value = e.translationY;
      const cur = pull.value;
      const max = Math.max(0, contentH.value - viewH.value);
      const scrollBy = (ny: number) => { // ny = desired offset; overshoot becomes pull
        if (ny < 0) { scrollTo(ref, 0, 0, false); y.value = 0; pull.value = -ny; }
        else if (ny > max) { scrollTo(ref, 0, max, false); y.value = max; pull.value = -(ny - max); }
        else { scrollTo(ref, 0, ny, false); y.value = ny; pull.value = 0; }
      };
      if (cur === 0) { scrollBy(y.value - dy); return; }
      const inward = (cur > 0 && dy < 0) || (cur < 0 && dy > 0);
      const resist = !inward ? 1 / (1 + (Math.abs(cur) * values.rubberCoefficient) / viewH.value) ** 2 : 1;
      const next = cur + dy * resist;
      if (cur > 0 && next < 0) scrollBy(-next); // crossed back inside: hand the remainder to scrolling
      else if (cur < 0 && next > 0) scrollBy(max - next);
      else pull.value = next;
    })
    .onFinalize((e) => { panning.value = false; settle(reduced ? 0 : e.velocityY); }), [reduced, spring]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrapStyle = useAnimatedStyle(() => {
    const cap = viewH.value * values.maxOverscrollFractionOfView;
    const o = Math.min(cap, rubberBand(Math.abs(pull.value), viewH.value));
    return { transform: [{ translateY: pull.value >= 0 ? o : -o }] };
  });

  // Indicator thumb: UI-thread transform; shrinks against the edge while overscrolled.
  const thumbStyle = useAnimatedStyle(() => {
    const h = viewH.value;
    const max = Math.max(1, contentH.value - h);
    const o = Math.min(h * values.maxOverscrollFractionOfView, rubberBand(Math.abs(pull.value), h));
    const thumbH = Math.max(MIN_THUMB, (h * h) / Math.max(h, contentH.value));
    const squash = reduced ? 0 : Math.min(thumbH * 0.5, o);
    const hh = thumbH - squash;
    const t = Math.min(1, Math.max(0, y.value / max)) * (h - thumbH) + (pull.value < 0 ? squash : 0);
    return {
      height: hh,
      opacity: contentH.value > h ? Math.max(bar.value, o > 0 ? 1 : 0) : 0,
      transform: [{ translateY: t }],
    };
  });

  const scrollProps: ScrollableProps = {
    ref, animatedProps, onScroll, scrollEventThrottle: 16, bounces: false, overScrollMode: "never", showsVerticalScrollIndicator: false,
    onLayout: (e) => { viewH.value = e.nativeEvent.layout.height; },
    onContentSizeChange: (_w, h) => { contentH.value = h; },
  };

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.fill, style]} collapsable={false}>
        <Animated.View style={[styles.fill, wrapStyle]}>
          {renderScrollable ? renderScrollable(scrollProps) : <Animated.ScrollView {...scrollProps}>{children}</Animated.ScrollView>}
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.thumb, { backgroundColor: indicatorColor }, thumbStyle]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: "hidden" },
  thumb: { position: "absolute", right: 2, top: 0, width: 3, borderRadius: 1.5 },
});
