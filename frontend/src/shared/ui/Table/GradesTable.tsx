import { motion } from "framer-motion";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// ─── Интерфейсы и данные ───
export interface Student {
  id: number;
  name: string;
  attendance: number;
  today: string;

  medal?: "gold" | "silver" | "bronze";
}

export const STUDENTS: Student[] = [
  {
    id: 1,
    name: "Madina Tursunova",
    attendance: 96,
    today: "Kelgan",

    medal: "gold",
  },
  {
    id: 2,
    name: "Javohir Aliyev",
    attendance: 94,
    today: "Kelgan",

    medal: "silver",
  },
  {
    id: 3,
    name: "Azizbek Karimov",
    attendance: 92,
    today: "Kelgan",

    medal: "bronze",
  },
  {
    id: 4,
    name: "Shahnoza Sobirova",
    attendance: 88,
    today: "Sababli",
  },
  {
    id: 5,
    name: "Bekzod Umarov",
    attendance: 82,
    today: "Kelgan",
  },
  {
    id: 6,
    name: "Diyor Rustamov",
    attendance: 78,
    today: "Sababsiz",
  },
  {
    id: 7,
    name: "Kamola Nurmatova",
    attendance: 75,
    today: "Sababli",
  },
  {
    id: 8,
    name: "Sardor To'rayev",
    attendance: 70,
    today: "Kelgan",
  },
];

const TODAY: Record<string, { icon: LucideIcon; color: string }> = {
  Kelgan: { icon: CheckCircle2, color: "text-emerald-500" },
  Sababli: { icon: MinusCircle, color: "text-yellow-500" },
  Sababsiz: { icon: XCircle, color: "text-red-500" },
};

const MEDALS = {
  gold: "bg-yellow-500",
  silver: "bg-gray-400",
  bronze: "bg-orange-500",
};

const BADGES: Record<string, string> = {
  "A'lo": "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Yaxshi: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  Qoniqarli: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  "Harakat kerak": "bg-red-500/10 text-red-500 border-red-500/20",
};

const SHINE =
  "bg-[linear-gradient(105deg,transparent_40%,var(--pdp-shine)_50%,transparent_60%)] bg-[length:250%_100%] bg-[position:100%_0] bg-no-repeat hover:bg-[position:0%_0] hover:transition-[background-position] hover:duration-[900ms] motion-reduce:bg-none";

const enter = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: {
    delay: i * 0.04,
    type: "spring" as const,
    stiffness: 260,
    damping: 26,
  },
});

const Avatar = ({ name }: { name: string }) => (
  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-bold text-gray-500 dark:bg-gray-700">
    {name.charAt(0)}
  </span>
);

const Attendance = ({ value }: { value: number }) => (
  <div className="flex w-full items-center gap-3">
    <div className="h-2 min-w-12 flex-1 overflow-hidden rounded-full bg-[var(--settings-bg)]">
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: value / 100 }}
        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
        className="h-full origin-left rounded-full bg-[#00b533]"
      />
    </div>
    <span className="w-10 text-right text-xs font-bold tabular-nums text-[var(--settings-text-muted)]">
      {value}%
    </span>
  </div>
);

function Today({ status }: { status: string }) {
  const item = TODAY[status];
  if (!item) return null;
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium">
      <item.icon className={`size-4 ${item.color}`} /> {status}
    </span>
  );
}

// ─── Основной компонент ───
const GradesTable = ({ filter = null }: { filter?: string | null }) => {
  const list = STUDENTS.filter((s) => !filter || s.today === filter);

  return (
    <>
      <div className="hidden lg:block">
        <table className="w-full text-left">
          {/* ✅ Добавили 4-й заголовок для колонки статуса */}
          <thead className="bg-[var(--settings-bg)]/50 text-xs uppercase text-[var(--settings-text-muted)]">
            <tr>
              <th className="w-16 px-4 py-4 font-semibold">#</th>
              <th className="px-4 py-4 font-semibold">Talaba</th>
              <th className="w-1/3 px-4 py-4 font-semibold">Davomat</th>
              <th className="w-32 px-4 py-4 font-semibold">Holat</th>
            </tr>
          </thead>
          <tbody
            key={filter ?? "all"}
            className="divide-y divide-[var(--settings-border)]"
          >
            {list.map((s, i) => (
              <motion.tr
                key={s.id}
                {...enter(i)}
                className={`hover:bg-black/5 dark:hover:bg-white/5 ${SHINE}`}
              >
                {/* Ранг отдельным блоком слева */}
                <td className="px-4 py-4 text-sm font-bold tabular-nums text-[var(--settings-text-muted)]">
                  {i + 1}
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} />
                    <span className="text-sm font-semibold">{s.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Attendance value={s.attendance} />
                </td>
                <td className="px-4 py-4">
                  <Today status={s.today} />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Телефон и планшет: карточки */}
      <ul
        key={filter ?? "all"}
        className="grid gap-3 px-3 pb-3 sm:grid-cols-2 sm:px-6 sm:pb-6 lg:hidden"
      >
        {list.map((s, i) => (
          <motion.li
            key={s.id}
            {...enter(i)}
            whileTap={{ scale: 0.98 }}
            className="min-w-0 space-y-3 rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-bg)]/50 p-4"
          >
            <div className="flex items-center gap-3">
              {/* Ранг слева от аватара */}
              <span className="w-4 shrink-0 text-center text-sm font-bold tabular-nums text-[var(--settings-text-muted)]">
                {i + 1}
              </span>
              <Avatar name={s.name} />
              <span className="min-w-0 flex-1 break-words text-sm font-semibold">
                {s.name}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Today status={s.today} />
            </div>
            <Attendance value={s.attendance} />
          </motion.li>
        ))}
      </ul>
    </>
  );
};

export default GradesTable;
