import { useEffect, useState } from "react";

export function TypewriterText({
  text,
  delay = 0,
  onComplete,
}: {
  text: string;
  delay?: number;
  onComplete?: () => void;
}) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        if (onComplete) setTimeout(onComplete, 4000);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [started, text, onComplete]);

  return <>{displayed}</>;
}
