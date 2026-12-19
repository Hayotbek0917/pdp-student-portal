import { memo, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  CalendarCheck,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertCircle,
  XCircle,
  User,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

type AttendanceStatus = "keldi" | "sababli" | "sababsiz";

interface StudentRow {
  id: number;
  name: string;
  initial: string;
  attendance: number;
  grade: number;
  status: AttendanceStatus;
}

const students: StudentRow[] = [
  {
    id: 1,
    name: "Madina Tursunova",
    initial: "M",
    attendance: 96,
    grade: 95,
    status: "keldi",
  },
  {
    id: 2,
    name: "Javohir Aliyev",
    initial: "J",
    attendance: 94,
    grade: 94,
    status: "keldi",
  },
  {
    id: 3,
    name: "Azizbek Karimov",
    initial: "A",
    attendance: 92,
    grade: 92,
    status: "keldi",
  },
  {
    id: 4,
    name: "Shahnoza Sobirova",
    initial: "S",
    attendance: 88,
    grade: 88,
    status: "sababli",
  },
  {
    id: 5,
    name: "Bekzod Umarov",
    initial: "B",
    attendance: 83,
    grade: 82,
    status: "keldi",
  },
  {
    id: 6,
    name: "Diyor Rustamov",
    initial: "D",
    attendance: 78,
    grade: 78,
    status: "sababsiz",
  },
  {
    id: 7,
    name: "Kamola Nurnatova",
    initial: "K",
    attendance: 75,
    grade: 75,
    status: "sababli",
  },
  {
    id: 8,
    name: "Sardor To'yayev",
    initial: "S",
    attendance: 70,
    grade: 70,
    status: "keldi",
  },
];

const StatusPill = memo(function StatusPill({
  status,
  active,
  onClick,
}: {
  status: AttendanceStatus;
  active: boolean;
  onClick: () => void;
}) {
  const config = {
    keldi: {
      label: "Kelgan",
      activeBg: "rgba(34,197,94,0.16)",
      activeFg: "#4ade80",
      activeBr: "#22c55e",
      icon: <CheckCircle2 className="size-3.5" />,
    },
    sababli: {
      label: "Sababli",
      activeBg: "rgba(245,158,11,0.16)",
      activeFg: "#fbbf24",
      activeBr: "#f59e0b",
      icon: <AlertCircle className="size-3.5" />,
    },
    sababsiz: {
      label: "Sababsiz",
      activeBg: "rgba(239,68,68,0.16)",
      activeFg: "#f87171",
      activeBr: "#ef4444",
      icon: <XCircle className="size-3.5" />,
    },
  }[status];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`pdp-focus inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1
                  text-[10px] sm:text-[11px] font-semibold transition-all duration-200
                  ${
                    active
                      ? ""
                      : "border-transparent bg-transparent text-[var(--pdp-stat-fg-muted)] hover:bg-[var(--pdp-nav-hover-bg)]"
                  }`}
      style={
        active
          ? {
              backgroundColor: config.activeBg,
              color: config.activeFg,
              borderColor: config.activeBr,
            }
          : undefined
      }
    >
      {active && config.icon}
      {config.label}
    </button>
  );
});

const StudentRowItem = memo(function StudentRowItem({
  row,
  index,
  reduce,
  onStatusChange,
}: {
  row: StudentRow;
  index: number;
  reduce: boolean;
  onStatusChange: (id: number, status: AttendanceStatus) => void;
}) {
  const statusColor =
    row.status === "keldi"
      ? "#22c55e"
      : row.status === "sababli"
        ? "#f59e0b"
        : "#ef4444";

  return (
    <motion.tr
      variants={rowVariants}
      className="border-b last:border-b-0 transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
      style={{ borderColor: "var(--pdp-card-border)" }}
    >
      {/* # */}
      <td
        className="py-3 pl-4 pr-2 text-[11px] tabular-nums sm:pl-5"
        style={{ color: "var(--pdp-stat-fg-muted)" }}
      >
        {index + 1}
      </td>

      {/* Talaba */}
      <td className="py-3 pr-3">
        <div className="flex items-center gap-2.5">
          <span
            className="grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold"
            style={{
              backgroundColor: "var(--pdp-card-border)",
              color: "var(--foreground)",
            }}
          >
            {row.initial}
          </span>
          <span
            className="truncate text-[12px] sm:text-[13px] font-semibold"
            style={{ color: "var(--foreground)" }}
          >
            {row.name}
          </span>
        </div>
      </td>

      {/* O'zlashtirish */}
      <td className="py-3 pr-4">
        <div className="flex items-center gap-2.5">
          <div
            className="h-1.5 w-20 sm:w-28 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--pdp-card-border)" }}
          >
            <motion.div
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${row.attendance}%` }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
              className="h-full rounded-full bg-[#22c55e]"
            />
          </div>
          <span
            className="w-9 text-[11px] font-semibold tabular-nums"
            style={{ color: "var(--foreground)" }}
          >
            {row.attendance}%
          </span>
        </div>
      </td>

      {/* Baho */}
      <td className="py-3 pr-4">
        <span
          className="inline-grid min-w-9 place-items-center rounded-[6px] px-2 py-1
                     text-[11px] font-bold tabular-nums"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            border: "1px solid var(--pdp-card-border)",
            color: "var(--foreground)",
          }}
        >
          {row.grade}
        </span>
      </td>

      {/* Holat */}
      <td className="py-3 pr-4 sm:pr-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["keldi", "sababli", "sababsiz"] as AttendanceStatus[]).map(
            (st) => (
              <StatusPill
                key={st}
                status={st}
                active={row.status === st}
                onClick={() => onStatusChange(row.id, st)}
              />
            ),
          )}
        </div>
      </td>
    </motion.tr>
  );
});

const StatBox = memo(function StatBox({
  title,
  value,
  delta,
  tone,
  icon,
}: {
  title: string;
  value: string;
  delta: string;
  tone: "green" | "neutral" | "red";
  icon: React.ReactNode;
}) {
  const styles = {
    green: {
      bg: "rgba(34,197,94,0.08)",
      br: "rgba(34,197,94,0.35)",
      val: "#22c55e",
      delta: "#4ade80",
    },
    neutral: {
      bg: "var(--pdp-card-bg)",
      br: "var(--pdp-card-border)",
      val: "var(--foreground)",
      delta: "#4ade80",
    },
    red: {
      bg: "rgba(239,68,68,0.08)",
      br: "rgba(239,68,68,0.35)",
      val: "#ef4444",
      delta: "#f87171",
    },
  }[tone];

  return (
    <div
      className="flex items-center justify-between rounded-[14px] border px-4 py-3.5 sm:px-5"
      style={{
        backgroundColor: styles.bg,
        borderColor: styles.br,
      }}
    >
      <div className="flex items-center gap-3.5">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full border"
          style={{
            borderColor: styles.br,
            color: styles.val,
          }}
        >
          {icon}
        </span>
        <div>
          <p
            className="text-[11px] font-medium"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {title}
          </p>
          <p
            className="mt-0.5 text-[18px] sm:text-[20px] font-bold tabular-nums leading-none"
            style={{ color: styles.val }}
          >
            {value}
          </p>
        </div>
      </div>
      <span
        className="self-end text-[11px] font-semibold tabular-nums"
        style={{ color: styles.delta }}
      >
        {delta}
      </span>
    </div>
  );
});

const TeacherAttendancePage = () => {
  const reduce = useReducedMotion() ?? false;
  const [rows, setRows] = useState<StudentRow[]>(students);
  const [selectedGroup, setSelectedGroup] = useState("Frontend N32");
  const [selectedMonth, setSelectedMonth] = useState("Dekabr 2026");

  const handleStatusChange = (id: number, status: AttendanceStatus) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const counts = {
    keldi: rows.filter((r) => r.status === "keldi").length,
    sababli: rows.filter((r) => r.status === "sababli").length,
    sababsiz: rows.filter((r) => r.status === "sababsiz").length,
  };

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-5">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="grid size-9 place-items-center rounded-[10px] border"
              style={{
                backgroundColor: "rgba(34,197,94,0.12)",
                borderColor: "rgba(34,197,94,0.3)",
                color: "#22c55e",
              }}
            >
              <CalendarCheck className="size-4.5" />
            </span>
            <h1
              className="font-heading text-[20px] sm:text-[24px] font-bold tracking-[-0.02em]"
              style={{ color: "var(--foreground)" }}
            >
              Davomat va Baholar
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-[10px] border px-3 py-2
                         text-[12px] font-semibold"
              style={{
                backgroundColor: "var(--pdp-card-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--foreground)",
              }}
            >
              {selectedGroup}
              <ChevronDown className="size-3.5" />
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-[10px] border px-3 py-2
                         text-[12px] font-semibold"
              style={{
                backgroundColor: "var(--pdp-card-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--foreground)",
              }}
            >
              {selectedMonth}
              <ChevronDown className="size-3.5" />
            </button>
          </div>
        </header>

        {/* Stats */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatBox
            title="O'rtacha baho"
            value="84%"
            delta="+ 12.4%"
            tone="green"
            icon={<TrendingUp className="size-4.5" />}
          />
          <StatBox
            title="Eng yuqori natija"
            value="96%"
            delta="+ 4.2%"
            tone="neutral"
            icon={<TrendingUp className="size-4.5" />}
          />
          <StatBox
            title="Eng past natija"
            value="70%"
            delta="- 1.2%"
            tone="red"
            icon={<TrendingDown className="size-4.5" />}
          />
        </section>

        {/* Table */}
        <section
          className="overflow-hidden rounded-[16px] border"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          <div className="flex items-center justify-between px-4 py-3.5 sm:px-5">
            <h2
              className="font-heading text-[14px] sm:text-[15px] font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              Talabalar
            </h2>
            <p
              className="text-[10px] sm:text-[11px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              Har bir talaba uchun davomat holatini tanlang
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr
                  className="border-y text-[10px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--pdp-card-border)",
                    color: "var(--pdp-stat-fg-muted)",
                  }}
                >
                  <th className="py-2.5 pl-4 pr-2 font-semibold sm:pl-5">#</th>
                  <th className="py-2.5 pr-3 font-semibold">Talaba</th>
                  <th className="py-2.5 pr-4 font-semibold">O'zlashtirish</th>
                  <th className="py-2.5 pr-4 font-semibold">Baho (%)</th>
                  <th className="py-2.5 pr-5 font-semibold">Holat</th>
                </tr>
              </thead>
              <motion.tbody
                variants={listVariants}
                initial={reduce ? false : "hidden"}
                animate="show"
              >
                {rows.map((row, idx) => (
                  <StudentRowItem
                    key={row.id}
                    row={row}
                    index={idx}
                    reduce={reduce}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </motion.tbody>
            </table>
          </div>
        </section>

        {/* Footer summary */}
        <section
          className="rounded-[16px] border p-4 sm:p-5"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          <p
            className="text-[11px] font-medium"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            Bugungi davomat
          </p>
          <p
            className="mt-1 text-[20px] font-bold tabular-nums"
            style={{ color: "var(--foreground)" }}
          >
            {counts.keldi}{" "}
            <span
              className="text-[14px] font-medium"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              / {rows.length}
            </span>
          </p>

          {/* Progress bar split */}
          <div className="mt-3 flex h-2 w-full overflow-hidden rounded-full">
            <div
              className="h-full bg-[#22c55e]"
              style={{ width: `${(counts.keldi / rows.length) * 100}%` }}
            />
            <div
              className="h-full bg-[#f59e0b]"
              style={{ width: `${(counts.sababli / rows.length) * 100}%` }}
            />
            <div
              className="h-full bg-[#ef4444]"
              style={{ width: `${(counts.sababsiz / rows.length) * 100}%` }}
            />
          </div>

          {/* Legend */}
          <div className="mt-4 space-y-2 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#22c55e]">
                <CheckCircle2 className="size-4" />
                Kelgan
              </span>
              <span
                className="font-semibold tabular-nums"
                style={{ color: "var(--foreground)" }}
              >
                {counts.keldi}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#f59e0b]">
                <AlertCircle className="size-4" />
                Sababli
              </span>
              <span
                className="font-semibold tabular-nums"
                style={{ color: "var(--foreground)" }}
              >
                {counts.sababli}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[#ef4444]">
                <XCircle className="size-4" />
                Sababsiz
              </span>
              <span
                className="font-semibold tabular-nums"
                style={{ color: "var(--foreground)" }}
              >
                {counts.sababsiz}
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default TeacherAttendancePage;
