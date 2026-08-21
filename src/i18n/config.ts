export type Locale = (typeof locales)[number];

export const locales = ["en", "lao"] as const;
export const defaultLocale: Locale = "en";
