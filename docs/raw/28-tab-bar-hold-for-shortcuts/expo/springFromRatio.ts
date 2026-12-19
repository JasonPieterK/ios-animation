/** Kotlin springs use (dampingRatio, stiffness). Reanimated uses (damping, stiffness, mass).
 *  damping = 2 * ratio * sqrt(stiffness * mass); mass is fixed at 1 so the formula is damping = 2 * ratio * sqrt(stiffness). */
export function springFromRatio(dampingRatio: number, stiffness: number) {
  return { damping: 2 * dampingRatio * Math.sqrt(stiffness), stiffness, mass: 1 } as const;
}
