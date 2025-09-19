import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "./locales/en/translation.json";
import zh from "./locales/zh/translation.json";
import es from "./locales/es/translation.json";
import ar from "./locales/ar/translation.json";
import fr from "./locales/fr/translation.json";
import fa from "./locales/fa/translation.json";
import de from "./locales/de/translation.json";
import ru from "./locales/ru/translation.json";
import ms from "./locales/ms/translation.json";
import pt from "./locales/pt/translation.json";
import it from "./locales/it/translation.json";
import tr from "./locales/tr/translation.json";
import lah from "./locales/lah/translation.json";
import ta from "./locales/ta/translation.json";
import ur from "./locales/ur/translation.json";
import ko from "./locales/ko/translation.json";
import hi from "./locales/hi/translation.json";
import bn from "./locales/bn/translation.json";
import ja from "./locales/ja/translation.json";
import vi from "./locales/vi/translation.json";
import te from "./locales/te/translation.json";
import mr from "./locales/mr/translation.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: false,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
    resources: {
      en: { translation: en },
      zh: { translation: zh },
      es: { translation: es },
      ar: { translation: ar },
      fr: { translation: fr },
      fa: { translation: fa },
      de: { translation: de },
      ru: { translation: ru },
      ms: { translation: ms },
      pt: { translation: pt },
      it: { translation: it },
      tr: { translation: tr },
      lah: { translation: lah },
      ta: { translation: ta },
      ur: { translation: ur },
      ko: { translation: ko },
      hi: { translation: hi },
      bn: { translation: bn },
      ja: { translation: ja },
      vi: { translation: vi },
      te: { translation: te },
      mr: { translation: mr },
    },
  });

export default i18n;
