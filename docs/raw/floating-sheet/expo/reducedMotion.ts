import { Easing } from "react-native-reanimated";
export { useReducedMotion } from "react-native-reanimated";

/** Calm fallback when the user asks for reduced motion: short fade-style timing, no springs, no bounce, no scale or parallax. */
export const calmTiming = { duration: 150, easing: Easing.out(Easing.quad) } as const;
