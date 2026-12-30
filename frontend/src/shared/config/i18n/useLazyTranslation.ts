// shared/config/i18n/useLazyTranslation.ts
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { hasBundle, loadNamespace, normalizeLang } from "./i18n";

export function useLazyTranslation(ns: string, lng?: string) {
  const { i18n } = useTranslation();
  const currentLng = normalizeLang(lng ?? i18n.language ?? "en");
  const bundleKey = `${currentLng}:${ns}`;

  const [readyKey, setReadyKey] = useState<string | null>(() =>
    hasBundle(currentLng, ns) ? bundleKey : null,
  );

  useEffect(() => {
    if (hasBundle(currentLng, ns)) {
      setReadyKey(bundleKey);
      return;
    }
    let cancelled = false;
    loadNamespace(currentLng, ns).then(() => {
      if (cancelled) return;
      setReadyKey(bundleKey);
    });
    return () => {
      cancelled = true;
    };
  }, [bundleKey, currentLng, ns]);

  const t = useTranslation(ns, {
    bindI18n: "loaded languageChanged",
  }).t;

  return { t, ready: readyKey === bundleKey };
}
