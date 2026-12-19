import { memo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  Building2,
  CalendarDays,
  Clock,
  Users,
  ClipboardCheck,
  BookOpen,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: EASE },
  },
};

interface Group {
  id: string;
  category: string;
  room: string;
  title: string;
  days: string;
  time: string;
  students: number;
  progress: number;
}

const groups: Group[] = [
  {
    id: "1",
    category: "Python & Django",
    room: "304-xona (IT Lab)",
    title: "Python Backend #12",
    days: "Seshanba, Payshanba, Shanba",
    time: "14:00 - 16:00",
    students: 14,
    progress: 68,
  },
  {
    id: "2",
    category: "Frontend React & Tailwind",
    room: "201-xona",
    title: "Web Dasturlash #08",
    days: "Seshanba, Payshanba, Shanba",
    time: "16:30 - 18:30",
    students: 16,
    progress: 45,
  },
  {
    id: "3",
    category: "JavaScript & TypeScript",
    room: "105-xona",
    title: "Frontend N32",
    days: "Dushanba, Chorshanba, Juma",
    time: "10:00 - 12:00",
    students: 12,
    progress: 82,
  },
];

const GroupCard = memo(function GroupCard({
  group,
  reduce,
}: {
  group: Group;
  reduce: boolean;
}) {
  return (
    <motion.article
      variants={cardVariants}
      className={`flex flex-col rounded-[16px] border p-4 sm:p-5
                  transition-colors duration-300
                  ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)]"}`}
      style={{
        backgroundColor: "var(--pdp-stat-bg)",
        borderColor: "var(--pdp-card-border)",
      }}
    >
      {/* Верхние бейджи */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center rounded-[8px] px-2.5 py-1
                     text-[11px] font-semibold border"
          style={{
            backgroundColor: "rgba(34,197,94,0.12)",
            color: "var(--pdp-stat-accent-fg)",
            borderColor: "rgba(34,197,94,0.25)",
          }}
        >
          {group.category}
        </span>

        <span
          className="inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1
                     text-[11px] font-medium border"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            color: "var(--pdp-stat-fg-muted)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          <Building2 className="size-3.5" />
          {group.room}
        </span>
      </div>

      {/* Заголовок */}
      <h3
        className="mt-3.5 font-heading text-[16px] sm:text-[17px] font-bold tracking-[-0.02em]"
        style={{ color: "var(--foreground)" }}
      >
        {group.title}
      </h3>

      {/* Метаданные */}
      <ul
        className="mt-3 space-y-1.5 text-[12px]"
        style={{ color: "var(--pdp-stat-fg-muted)" }}
      >
        <li className="flex items-center gap-2">
          <CalendarDays className="size-3.5 shrink-0" />
          <span className="truncate">{group.days}</span>
        </li>
        <li className="flex items-center gap-2">
          <Clock className="size-3.5 shrink-0" />
          <span className="tabular-nums">{group.time}</span>
        </li>
        <li className="flex items-center gap-2">
          <Users className="size-3.5 shrink-0" />
          <span>
            Jami o'quvchilar:{" "}
            <span style={{ color: "var(--foreground)", fontWeight: 600 }}>
              {group.students} nafar
            </span>
          </span>
        </li>
      </ul>

      {/* Прогресс */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span style={{ color: "var(--pdp-stat-fg-muted)" }}>
            O'quv dasturi
          </span>
          <span
            className="font-semibold tabular-nums"
            style={{ color: "var(--foreground)" }}
          >
            {group.progress}%
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--pdp-card-border)" }}
        >
          <motion.div
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${group.progress}%` }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
            className="h-full rounded-full bg-[#22c55e]"
          />
        </div>
      </div>

      {/* Кнопки */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          className="pdp-focus inline-flex items-center justify-center gap-1.5
                     rounded-[10px] bg-[#22c55e] px-3 py-2.5
                     text-[12px] font-semibold text-[#06210f]
                     transition-colors duration-200 hover:bg-[#16a34a]
                     active:scale-[0.98]"
        >
          <ClipboardCheck className="size-4" />
          Davomat
        </button>

        <button
          type="button"
          className="pdp-focus inline-flex items-center justify-center gap-1.5
                     rounded-[10px] border px-3 py-2.5
                     text-[12px] font-semibold
                     transition-colors duration-200 hover:bg-[var(--pdp-nav-hover-bg)]
                     active:scale-[0.98]"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
            color: "var(--foreground)",
          }}
        >
          <BookOpen className="size-4" />
          Vazifalar
        </button>
      </div>
    </motion.article>
  );
});

const TeacherGroupsPage = () => {
  const reduce = useReducedMotion() ?? false;

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        {/* Заголовок страницы */}
        <header className="flex flex-col gap-1">
          <h1
            className="font-heading text-[22px] sm:text-[26px] font-bold tracking-[-0.02em]"
            style={{ color: "var(--foreground)" }}
          >
            Mening guruhlarim
          </h1>
          <p
            className="text-[12px] sm:text-[13px]"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            Payshanba, 17-Dekabr, 2026
          </p>
        </header>

        {/* Внешняя панель */}
        <section
          className="rounded-[16px] border p-4 sm:p-5"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          <div className="mb-4">
            <h2
              className="font-heading text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em]"
              style={{ color: "var(--foreground)" }}
            >
              Biriktirilgan o'quv guruhlari
            </h2>
            <p
              className="mt-0.5 text-[11px] sm:text-[12px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              Siz dars berayotgan barcha faol guruhlar ro'yxati
            </p>
          </div>

          <motion.div
            variants={listVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} reduce={reduce} />
            ))}
          </motion.div>
        </section>
      </div>
    </main>
  );
};

export default TeacherGroupsPage;
