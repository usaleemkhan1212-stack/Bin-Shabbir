/**
 * Kept for the components carried over from the Hydrogen version, which
 * switch between a live store and a price-less preview. This site always
 * sells, so every page renders in "live" mode.
 */
export type StorefrontMode = "live" | "preview";

export const MODE: StorefrontMode = "live";
