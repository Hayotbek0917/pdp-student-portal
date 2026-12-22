import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { loadNamespace, normalizeLang } from "./i18n";

export function useLazyTranslation(ns: string, lng?: string) {
  const { i18n } = useTranslation();
  const currentLng = normalizeLang(lng ?? i18n.language ?? "en");
  const bundleKey = `${currentLng}:${ns}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(() =>
    i18n.hasResourceBundle(currentLng, ns) ? bundleKey : null,
  );

  const alreadyHasBundle = i18n.hasResourceBundle(currentLng, ns);
  const ready = alreadyHasBundle || loadedKey === bundleKey;

  useEffect(() => {
    if (alreadyHasBundle) return;
    let cancelled = false;
    loadNamespace(currentLng, ns).then(() => {
      if (!cancelled) setLoadedKey(bundleKey);
    });
    return () => {
      cancelled = true;
    };
  }, [alreadyHasBundle, bundleKey, currentLng, ns]);

  useEffect(() => {
    const handler = () => {
      if (i18n.hasResourceBundle(currentLng, ns)) {
        setLoadedKey(bundleKey);
      }
    };
    i18n.on("loaded", handler);
    return () => {
      i18n.off("loaded", handler);
    };
  }, [bundleKey, currentLng, ns, i18n]);

  const t = useTranslation(ns).t;
  return { t, ready };
}
