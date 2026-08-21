import { getUserLocale } from "@/shared/services/locale/LocaleServer";
import { getRequestConfig } from "next-intl/server";

import type { Locale } from "./config";

export enum EMessage {
  HOME = "home",
 
}

const messagesFolders = Object.values(EMessage);

const STATIC_FEATURE_MESSAGES: Partial<
  Record<string, Partial<Record<Locale, object>>>
> = {
  [EMessage.INTERNET_SERVICES]: {
    en: internetServicesEn,
    lao: internetServicesLao,
  },
};

export default getRequestConfig(async () => {
  const locale = await getUserLocale();

  const messages = Object.fromEntries(
    await Promise.all(
      messagesFolders.map(async (feature) => {
        const staticMessages = STATIC_FEATURE_MESSAGES[feature]?.[locale as Locale];

        try {
          const languageModule = await import(
            `../../messages/${feature}/${locale}.json`
          );
          return [feature, languageModule.default];
        } catch {
          if (staticMessages) {
            return [feature, staticMessages];
          }

          return [feature, {}];
        }
      }),
    ),
  );

  return {
    locale,
    messages,
  };
});
