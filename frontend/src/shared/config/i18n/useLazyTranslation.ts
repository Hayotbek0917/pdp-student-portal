import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { loadNamespace, normalizeLang } from "./i18n";

export function useLazyTranslation(ns: string, lng?: string) {
  const { i18n } = useTranslation();
  const currentLng = normalizeLang(lng ?? i18n.language ?? "en");
  const [ready, setReady] = useState(() =>
    i18n.hasResourceBundle(currentLng, ns),
  );

  useEffect(() => {
    let cancelled = false;
    if (i18n.hasResourceBundle(currentLng, ns)) {
      setReady(true);
      return;
    }
    setReady(false);
    loadNamespace(currentLng, ns).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [currentLng, ns, i18n]);

  useEffect(() => {
    const handler = () => {
      if (i18n.hasResourceBundle(currentLng, ns)) {
        setReady(true);
      }
    };
    i18n.on("loaded", handler);
    return () => {
      i18n.off("loaded", handler);
    };
  }, [currentLng, ns, i18n]);

  const t = useTranslation(ns).t;
  return { t, ready };
}
