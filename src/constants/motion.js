/**
 * Shared motion constants — single source of truth for easing, durations,
 * and timing used across the project.
 *
 * The primary curve (EASE) is an expo-out equivalent: fast departure,
 * long deceleration. It reads as confident and physical without overshooting.
 * Every entrance, filter transition, and modal uses the same curve so motion
 * feels like one system rather than per-component choices.
 */

/** Primary ease — expo-out. Use for entrances, transitions, reveals. */
export const EASE = [0.16, 1, 0.3, 1]

/** Subtle ease — for small state changes (hover, focus, filter tabs). */
export const EASE_SUBTLE = [0.25, 0.46, 0.45, 0.94]

/** Standard entrance duration (ms) for content blocks. */
export const DURATION = 0.6

/** Micro-transition duration for filters, tabs, small shifts. */
export const DURATION_MICRO = 0.28

/** Stagger interval between sibling items entering. */
export const STAGGER = 0.08
