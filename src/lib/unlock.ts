import { PAYWALL } from '../config'

/**
 * The one place that decides what's unlocked. Today everything is free.
 *
 * Later (Section 11 of the plan): when PAYWALL flags are turned on, this is where we'll
 * check whether the person paid (e.g. a Stripe Payment Link that redirects back with a code).
 * The rest of the app only ever calls these functions, so no other code needs to change.
 */
let paid = false

export const isSavageUnlocked = () => !PAYWALL.lockSavageMode || paid
export const isFullExportUnlocked = () => !PAYWALL.lockFullExport || paid

/** Placeholder for the future payment flow. */
export function markPaid() {
  paid = true
}
