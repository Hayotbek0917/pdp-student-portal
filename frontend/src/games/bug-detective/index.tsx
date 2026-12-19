// index.tsx
import { useState } from "react";
import { Gamepad2, Bug } from "lucide-react";
import TypingRace from "./TypingRace";
import DebugDetective from "./DebugDetective";
import "./Typing-style.css";

const GAMES = [
  { id: "race", label: "Typing Poyga", Icon: Gamepad2, View: TypingRace },
  { id: "debug", label: "Debug Detektiv", Icon: Bug, View: DebugDetective },
] as const;

export default function App() {
  const [id, setId] = useState<(typeof GAMES)[number]["id"]>("race");
  const { View } = GAMES.find((g) => g.id === id)!;
  return (
    <>
      <nav
        aria-label="O‘yinlar"
        className="mx-auto flex max-w-[1200px] gap-2 px-4 pt-4 sm:px-5"
      >
        {GAMES.map(({ id: gid, label, Icon }) => (
          <button
            key={gid}
            type="button"
            aria-current={id === gid}
            onClick={() => setId(gid)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition ${
              id === gid
                ? "border-[#ff3d9a] bg-[#ff3d9a]/15 text-white"
                : "border-[#2d2368] text-[#7d78b5] hover:text-white"
            }`}
          >
            <Icon size={16} aria-hidden /> {label}
          </button>
        ))}
      </nav>
      <View key={id} />
    </>
  );
}
