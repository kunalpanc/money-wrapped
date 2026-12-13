// App-wide settings. Edit freely.

export const SITE_NAME = 'Money Wrapped'
export const SITE_URL = 'moneywrapped.app' // placeholder: shown as the watermark on slides
export const WRAPPED_YEAR = 2026

/**
 * Paywall switches (Section 11 of the plan).
 * Everything is free during launch week. Later, set these to true and the
 * app will ask for an unlock before Savage mode / full HD export.
 * No payment code exists yet: this is just the switch.
 */
export const PAYWALL = {
  lockSavageMode: false,
  lockFullExport: false,
}
