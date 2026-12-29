// shared/config/i18n/useLazyTranslation.ts
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { hasBundle, loadNamespace, normalizeLang } from "./i18n";

export function useLazyTranslation(ns: string, lng?: string) {
  const { i18n } = useTranslation();
  const currentLng = normalizeLang(lng ?? i18n.language ?? "en");
  const bundleKey = `${currentLng}:${ns}`;

  const [loadedKey, setLoadedKey] = useState<string | null>(() =>
    hasBundle(currentLng, ns) ? bundleKey : null,
  );

  const alreadyHasBundle = hasBundle(currentLng, ns);
  const ready = alreadyHasBundle || loadedKey === bundleKey;

  useEffect(() => {
    if (alreadyHasBundle) {
      setLoadedKey(bundleKey);
      return;
    }
    let cancelled = false;
    loadNamespace(currentLng, ns).then(() => {
      if (!cancelled) setLoadedKey(bundleKey);
    });
    return () => {
      cancelled = true;
    };
  }, [alreadyHasBundle, bundleKey, currentLng, ns]);

  // при смене языка сбрасываем loadedKey и перезагружаем
  useEffect(() => {
    setLoadedKey(hasBundle(currentLng, ns) ? bundleKey : null);
  }, [currentLng, ns, bundleKey]);

  const t = useTranslation(ns).t;
  return { t, ready };
}
