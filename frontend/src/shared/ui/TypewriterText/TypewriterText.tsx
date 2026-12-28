// src/shared/ui/TypewriterText/TypewriterText.tsx
import { useEffect, useState } from "react";

export function TypewriterText({
  text,
  delay = 0,
  speed = 40,
  hold = 3500,
  onComplete,
}: {
  text: string;
  delay?: number;
  speed?: number;
  hold?: number;
  onComplete?: () => void;
}) {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setStarted(false);
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay, text]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        if (onComplete) {
          setTimeout(onComplete, hold);
        }
      }
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed, hold, onComplete]);

  return <>{displayed}</>;
}
