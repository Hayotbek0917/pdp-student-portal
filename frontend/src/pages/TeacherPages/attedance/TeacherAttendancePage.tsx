// src/pages/teacher/TeacherAttendancePage.tsx
import { memo, useState } from "react";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  MessageSquareWarning,
  TrendingDown,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import ParentNotificationModal from "./ui/ParentNotificationModal";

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
      activeBg: "var(--pdp-lib-accent-soft)",
      activeFg: "var(--pdp-lib-accent-fg)",
      activeBr: "var(--pdp-lib-accent-fg)",
      icon: <CheckCircle2 className="size-3.5" aria-hidden="true" />,
    },
    sababli: {
      label: "Sababli",
      activeBg: "rgba(245,158,11,0.16)",
      activeFg: "#fbbf24",
      activeBr: "rgba(245,158,11,0.5)",
      icon: <AlertCircle className="size-3.5" aria-hidden="true" />,
    },
    sababsiz: {
      label: "Sababsiz",
      activeBg: "rgba(239,68,68,0.16)",
      activeFg: "#f87171",
      activeBr: "rgba(239,68,68,0.5)",
      icon: <XCircle className="size-3.5" aria-hidden="true" />,
    },
  }[status];

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`pdp-focus inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold transition-[border-color,color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
        active
          ? "shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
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
  onStatusChange,
  onNotify,
}: {
  row: StudentRow;
  index: number;
  onStatusChange: (id: number, status: AttendanceStatus) => void;
  onNotify: () => void;
}) {
  return (
    <tr className="border-b border-[var(--pdp-card-border)] transition-colors duration-300 last:border-b-0 hover:bg-[var(--pdp-nav-hover-bg)]">
      <td className="py-3 pl-4 pr-2 text-[11px] tabular-nums text-[var(--pdp-stat-fg-muted)] sm:pl-5">
        {index + 1}
      </td>

      <td className="py-3 pr-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[11px] font-bold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
            {row.initial}
          </span>
          <span className="truncate text-[12px] sm:text-[13px] font-semibold text-[var(--foreground)]">
            {row.name}
          </span>
        </div>
      </td>

      <td className="py-3 pr-4">
        <div className="flex items-center gap-2.5">
          <div
            className="relative h-2 w-20 overflow-hidden rounded-full sm:w-28 bg-[var(--pdp-hw-track)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={row.attendance}
            aria-label={`${row.name} o'zlashtirish`}
          >
            <div
              className="h-full rounded-full bg-[var(--pdp-lib-accent-fg)] shadow-[0_0_8px_var(--pdp-lib-accent-fg)]"
              style={{ width: `${row.attendance}%` }}
            />
          </div>
          <span className="w-9 text-[11px] font-semibold tabular-nums text-[var(--foreground)]">
            {row.attendance}%
          </span>
        </div>
      </td>

      <td className="py-3 pr-4">
        <span className="inline-grid min-w-9 place-items-center rounded-[8px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2 py-1 text-[11px] font-bold tabular-nums text-[var(--foreground)] ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] dark:ring-white/[0.06]">
          {row.grade}
        </span>
      </td>

      <td className="py-3 pr-4">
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

      <td className="py-3 pr-4 sm:pr-5">
        <button
          type="button"
          onClick={onNotify}
          aria-label={`${row.name} bo'yicha shikoyat yuborish`}
          className="pdp-focus inline-flex items-center gap-1.5 rounded-[10px] border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-semibold text-red-500 transition-colors duration-200 hover:border-red-500/50 hover:bg-red-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500/50"
        >
          <MessageSquareWarning className="size-3.5" aria-hidden="true" />
          Shikoyat
        </button>
      </td>
    </tr>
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
      val: "var(--pdp-lib-accent-fg)",
      delta: "var(--pdp-lib-accent-fg)",
    },
    neutral: { val: "var(--foreground)", delta: "var(--pdp-lib-accent-fg)" },
    red: { val: "#ef4444", delta: "#f87171" },
  }[tone];

  return (
    <div className="rounded-[18px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-4 shadow-[var(--pdp-stat-shadow)]">
      <div className="flex items-center gap-3.5">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-[12px] border border-[var(--pdp-card-border)]"
          style={{ color: styles.val }}
          aria-hidden="true"
        >
          {icon}
        </span>
        <div>
          <p className="text-[11px] font-medium text-[var(--pdp-stat-fg-muted)]">
            {title}
          </p>
          <p
            className="mt-0.5 text-[20px] sm:text-[22px] font-bold tabular-nums leading-none"
            style={{ color: styles.val }}
          >
            {value}
          </p>
        </div>
      </div>
      <p
        className="mt-2 text-[11px] font-semibold tabular-nums"
        style={{ color: styles.delta }}
      >
        {delta}
      </p>
    </div>
  );
});

const TeacherAttendancePage = () => {
  const [rows, setRows] = useState<StudentRow[]>(students);
  const [notifyStudent, setNotifyStudent] = useState<StudentRow | null>(null);

  const handleStatusChange = (id: number, status: AttendanceStatus) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const counts = {
    keldi: rows.filter((r) => r.status === "keldi").length,
    sababli: rows.filter((r) => r.status === "sababli").length,
    sababsiz: rows.filter((r) => r.status === "sababsiz").length,
  };

  return (
    <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-5">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
              <CalendarCheck className="size-5" aria-hidden="true" />
            </span>
            <h1 className="font-heading text-[24px] sm:text-[30px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
              Davomat va Baholar
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {["Frontend N32", "Dekabr 2026"].map((label) => (
              <button
                key={label}
                type="button"
                className="pdp-focus inline-flex items-center gap-2 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-2 text-[12px] font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 hover:border-[var(--pdp-card-hover-br)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] dark:ring-white/[0.06]"
              >
                {label}
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </button>
            ))}
          </div>
        </header>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <StatBox
            title="O'rtacha baho"
            value="84%"
            delta="+ 12.4%"
            tone="green"
            icon={<TrendingUp className="size-5" />}
          />
          <StatBox
            title="Eng yuqori natija"
            value="96%"
            delta="+ 4.2%"
            tone="neutral"
            icon={<TrendingUp className="size-5" />}
          />
          <StatBox
            title="Eng past natija"
            value="70%"
            delta="- 1.2%"
            tone="red"
            icon={<TrendingDown className="size-5" />}
          />
        </section>

        <section className="overflow-hidden rounded-[22px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]">
          <div className="flex items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-[10px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                <Users className="size-4" aria-hidden="true" />
              </span>
              <h2 className="font-heading text-[15px] sm:text-[17px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Talabalar
              </h2>
            </div>
            <p className="text-[10px] sm:text-[11px] text-[var(--pdp-stat-fg-muted)]">
              Har bir talaba uchun davomat holatini tanlang
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[var(--pdp-card-border)] text-[10px] uppercase tracking-wider text-[var(--pdp-stat-fg-muted)]">
                  <th className="py-2.5 pl-4 pr-2 font-semibold sm:pl-5">#</th>
                  <th className="py-2.5 pr-3 font-semibold">Talaba</th>
                  <th className="py-2.5 pr-4 font-semibold">O'zlashtirish</th>
                  <th className="py-2.5 pr-4 font-semibold">Baho (%)</th>
                  <th className="py-2.5 pr-4 font-semibold">Holat</th>
                  <th className="py-2.5 pr-5 font-semibold">Amallar</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <StudentRowItem
                    key={row.id}
                    row={row}
                    index={idx}
                    onStatusChange={handleStatusChange}
                    onNotify={() => setNotifyStudent(row)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-[22px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 shadow-[var(--pdp-stat-shadow)] sm:p-5">
          <p className="text-[11px] font-medium text-[var(--pdp-stat-fg-muted)]">
            Bugungi davomat
          </p>
          <p className="mt-1 text-[22px] font-bold tabular-nums text-[var(--foreground)]">
            {counts.keldi}{" "}
            <span className="text-[14px] font-medium text-[var(--pdp-stat-fg-muted)]">
              / {rows.length}
            </span>
          </p>

          <div
            className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--pdp-hw-track)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={rows.length}
            aria-valuenow={counts.keldi}
            aria-label="Bugungi davomat"
          >
            <div
              className="h-full bg-[var(--pdp-lib-accent-fg)]"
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

          <div className="mt-4 space-y-2 text-[12px]">
            {[
              {
                label: "Kelgan",
                count: counts.keldi,
                color: "var(--pdp-lib-accent-fg)",
                Icon: CheckCircle2,
              },
              {
                label: "Sababli",
                count: counts.sababli,
                color: "#f59e0b",
                Icon: AlertCircle,
              },
              {
                label: "Sababsiz",
                count: counts.sababsiz,
                color: "#ef4444",
                Icon: XCircle,
              },
            ].map(({ label, count, color, Icon }) => (
              <div key={label} className="flex items-center justify-between">
                <span
                  className="inline-flex items-center gap-2 font-semibold"
                  style={{ color }}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </span>
                <span className="font-semibold tabular-nums text-[var(--foreground)]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ParentNotificationModal
        open={!!notifyStudent}
        student={notifyStudent}
        onClose={() => setNotifyStudent(null)}
        onSend={(data) => {
          console.log("notify parent", data);
          setNotifyStudent(null);
        }}
      />
    </main>
  );
};

export default TeacherAttendancePage;
