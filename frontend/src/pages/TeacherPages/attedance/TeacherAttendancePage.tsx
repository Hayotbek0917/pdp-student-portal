// src/pages/teacher/TeacherAttendancePage.tsx
import {
  memo,
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  type ReactNode,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  MessageSquareWarning,
  TrendingDown,
  TrendingUp,
  Users,
  Check,
  ChevronDown,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import ParentNotificationModal from "./ui/ParentNotificationModal";
import {
  useSaveAttendanceMutation,
  useSaveGradeMutation,
  useSendParentNotificationMutation,
  useTeacherAttendanceQuery,
  useTeacherGroups,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";

type MarkedStatus = "keldi" | "sababli" | "sababsiz";
type AttendanceStatus = MarkedStatus | "unmarked";

interface StudentRow {
  id: number;
  name: string;
  initial: string;
  attendance: number;
  grade: number;
  status: AttendanceStatus;
}

const GROUPS: string[] = [];
const MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
];
const YEARS = Array.from({ length: 3 }, (_, i) =>
  String(new Date().getFullYear() - i),
);

const ACCENT = "var(--pdp-lib-accent-fg)";

const STATUS = {
  keldi: {
    label: "Kelgan",
    Icon: CheckCircle2,
    bg: "var(--pdp-lib-accent-soft)",
    fg: ACCENT,
    br: ACCENT,
    solid: ACCENT,
  },
  sababli: {
    label: "Sababli",
    Icon: AlertCircle,
    bg: "rgba(245,158,11,0.16)",
    fg: "#fbbf24",
    br: "rgba(245,158,11,0.5)",
    solid: "#f59e0b",
  },
  sababsiz: {
    label: "Sababsiz",
    Icon: XCircle,
    bg: "rgba(239,68,68,0.16)",
    fg: "#f87171",
    br: "rgba(239,68,68,0.5)",
    solid: "#ef4444",
  },
};
const STATUS_KEYS = Object.keys(STATUS) as MarkedStatus[];

const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};

const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";

/* Число, которое «накручивается» от нуля */
function Num({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

function Popover({
  text,
  label,
  popup,
  className,
  panelClass,
  children,
}: {
  text: string;
  label: string;
  popup: "listbox" | "dialog";
  className: string;
  panelClass: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.button
        type="button"
        aria-haspopup={popup}
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        onClick={() => setOpen((v) => !v)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        transition={spring}
        className={`${FOCUS} inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 hover:border-[var(--pdp-card-hover-br)] dark:ring-white/[0.06]`}
      >
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="truncate"
        >
          {text}
        </motion.span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring}>
          <ChevronDown className="size-4" aria-hidden="true" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role={popup === "dialog" ? "dialog" : undefined}
            aria-label={label}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.97,
              transition: { duration: 0.12 },
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`absolute left-0 z-[70] mt-1.5 w-full min-w-[240px] origin-top overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-2 shadow-[var(--pdp-card-hover-sh)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] ${panelClass}`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Option({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.95 }}
      className={`flex w-full items-center justify-between gap-1 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
        selected
          ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
          : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
    </motion.button>
  );
}

/* Карточка статистики с подсветкой, следующей за курсором */
function StatBox({
  title,
  value,
  delta,
  color,
  deltaColor,
  Icon,
  name,
}: {
  title: string;
  value: number;
  delta: string;
  color: string;
  deltaColor: string;
  Icon: LucideIcon;
  name?: string;
}) {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const glow = useMotionTemplate`radial-gradient(220px circle at ${x}px ${y}px, color-mix(in srgb, ${color} 14%, transparent), transparent 75%)`;
  const move = (e: ReactMouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <motion.div
      variants={rise}
      whileHover={{ y: -5 }}
      onMouseMove={move}
      className="group relative overflow-hidden rounded-[24px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-5 shadow-[var(--pdp-stat-shadow)]"
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: glow }}
      />
      <div className="relative flex items-center gap-4">
        <motion.span
          className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-card-border)]"
          style={{ color }}
          initial={{ rotate: -90, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ ...spring, delay: 0.25 }}
          aria-hidden="true"
        >
          <Icon className="size-6" />
        </motion.span>
        <div>
          <p className={`text-sm font-medium ${MUTED}`}>{title}</p>
          <p
            className="mt-1 text-3xl font-bold leading-none tabular-nums"
            style={{ color }}
          >
            <Num value={value} suffix="%" />
          </p>
        </div>
      </div>
      {name && (
        <p className="relative mt-3 truncate text-sm font-semibold text-[var(--foreground)]">
          {name}
        </p>
      )}
      <p
        className="relative mt-2 text-xs font-semibold tabular-nums"
        style={{ color: deltaColor }}
      >
        {delta}
      </p>
    </motion.div>
  );
}

/* Кольцевая диаграмма и легенда посещаемости */
function Summary({ rows }: { rows: StudentRow[] }) {
  const total = rows.length;
  const parts = STATUS_KEYS.map((key) => ({
    key,
    count: rows.filter((r) => r.status === key).length,
  }));
  const present = parts[0].count;

  return (
    <motion.section
      variants={rise}
      className={`${CARD} flex flex-col items-center gap-6 rounded-[28px] p-6 sm:flex-row sm:gap-8 sm:p-8`}
    >
      <div
        className="relative size-44 shrink-0"
        role="img"
        aria-label={`Bugungi davomat: ${present} / ${total}`}
      >
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            strokeWidth="10"
            stroke="var(--pdp-hw-track)"
          />
          {parts.map(({ key, count }, i) => (
            <motion.circle
              key={key}
              cx="50"
              cy="50"
              r="42"
              fill="none"
              strokeWidth="10"
              stroke={STATUS[key].solid}
              initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
              animate={{
                pathLength: total ? count / total : 0,
                pathOffset: total
                  ? parts.slice(0, i).reduce((s, p) => s + p.count, 0) / total
                  : 0,
                opacity: count ? 1 : 0,
              }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <p className="text-3xl font-bold leading-none tabular-nums text-[var(--foreground)]">
            <Num
              value={total ? Math.round((present / total) * 100) : 0}
              suffix="%"
            />
          </p>
          <p className={`mt-1.5 text-sm tabular-nums ${MUTED}`}>
            {present} / {total}
          </p>
        </div>
      </div>

      <div className="w-full space-y-4">
        <h2 className="font-heading text-xl font-bold text-[var(--foreground)] sm:text-2xl">
          Bugungi davomat
        </h2>
        {parts.map(({ key, count }) => {
          const { label, Icon, solid } = STATUS[key];
          return (
            <div
              key={key}
              className="grid grid-cols-[110px_1fr_32px] items-center gap-4 text-sm font-semibold"
            >
              <span
                className="inline-flex items-center gap-2"
                style={{ color: solid }}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </span>
              <span className="h-2.5 overflow-hidden rounded-full bg-[var(--pdp-hw-track)]">
                <motion.span
                  className="block h-full rounded-full"
                  style={{ backgroundColor: solid }}
                  initial={{ width: 0 }}
                  animate={{ width: `${total ? (count / total) * 100 : 0}%` }}
                  transition={spring}
                />
              </span>
              <span className="text-right tabular-nums text-[var(--foreground)]">
                <Num value={count} />
              </span>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

const COLS =
  "@4xl:grid-cols-[32px_minmax(0,1fr)_minmax(0,1fr)_68px_320px_120px]";

function GradeInput({
  value,
  studentName,
  onSave,
}: {
  value: number;
  studentName: string;
  onSave: (score: number) => void;
}) {
  const [draft, setDraft] = useState(String(value));

  const commit = () => {
    const parsed = Number.parseInt(draft, 10);
    if (Number.isNaN(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.max(0, Math.min(100, parsed));
    setDraft(String(clamped));
    if (clamped !== value) {
      onSave(clamped);
    }
  };

  return (
    <input
      type="number"
      min={0}
      max={100}
      inputMode="numeric"
      aria-label={`${studentName} bahosi (%)`}
      title="Bahoni kiriting (0–100) va Enter bosing"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.currentTarget.blur();
        } else if (e.key === "Escape") {
          setDraft(String(value));
          e.currentTarget.blur();
        }
      }}
      className={`${FOCUS} w-full [appearance:textfield] rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2 py-1.5 text-center text-sm font-bold tabular-nums text-[var(--foreground)] ring-1 ring-inset ring-white/10 transition-colors hover:border-[var(--pdp-lib-accent-fg)]/50 focus:border-[var(--pdp-lib-accent-fg)] dark:ring-white/[0.06] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
    />
  );
}

const StudentItem = memo(function StudentItem({
  row,
  index,
  onStatusChange,
  onGradeChange,
  onNotify,
}: {
  row: StudentRow;
  index: number;
  onStatusChange: (id: number, status: AttendanceStatus) => void;
  onGradeChange: (id: number, score: number) => void;
  onNotify: (row: StudentRow) => void;
}) {
  return (
    <motion.li
      variants={rise}
      className={`relative grid grid-cols-[28px_minmax(0,1fr)_68px] items-center gap-4 border-t border-[var(--pdp-card-border)] px-5 py-4 transition-colors duration-300 hover:bg-[var(--pdp-nav-hover-bg)] sm:px-6 ${COLS}`}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-2 left-0 w-[4px] rounded-r-full"
        animate={{ opacity: [0, 1] }}
        key={row.status}
        style={{
          backgroundColor:
            row.status === "unmarked"
              ? "var(--pdp-stat-fg-muted)"
              : STATUS[row.status].solid,
        }}
      />
      <span className={`text-sm tabular-nums ${MUTED}`}>{index + 1}</span>

      <div className="flex min-w-0 items-center gap-3">
        <motion.span
          whileHover={{ rotate: 12, scale: 1.15 }}
          className="grid size-11 shrink-0 place-items-center rounded-full border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-sm font-bold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
        >
          {row.initial}
        </motion.span>
        <span className="truncate text-base font-semibold text-[var(--foreground)]">
          {row.name}
        </span>
      </div>

      <div className="order-1 col-span-full flex items-center gap-3 @4xl:order-none @4xl:col-span-1">
        <div
          className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--pdp-hw-track)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={row.attendance}
          aria-label={`${row.name} o'zlashtirish`}
        >
          <motion.div
            className="relative h-full overflow-hidden rounded-full bg-[var(--pdp-lib-accent-fg)] shadow-[0_0_8px_var(--pdp-lib-accent-fg)]"
            initial={{ width: 0 }}
            animate={{ width: `${row.attendance}%` }}
            transition={{
              duration: 0.6,
              delay: 0.08 + index * 0.03,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 0.7, delay: 0.7 + index * 0.03 }}
            />
          </motion.div>
        </div>
        <span className="w-12 text-sm font-semibold tabular-nums text-[var(--foreground)]">
          {row.attendance}%
        </span>
      </div>

      <GradeInput
        key={`${row.id}-${row.grade}`}
        value={row.grade}
        studentName={row.name}
        onSave={(score) => onGradeChange(row.id, score)}
      />

      <div className="order-2 col-span-full grid grid-cols-3 rounded-full border border-[var(--pdp-card-border)] p-1 @4xl:order-none @4xl:col-span-1">
        {STATUS_KEYS.map((key) => {
          const { label, Icon, bg, fg, br } = STATUS[key];
          const active = row.status === key;
          return (
            <motion.button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => onStatusChange(row.id, key)}
              whileTap={{ scale: 0.9 }}
              className={`${FOCUS} relative rounded-full px-3 py-2 text-sm font-semibold transition-colors ${active ? "" : `${MUTED} hover:bg-[var(--pdp-nav-hover-bg)]`}`}
              style={active ? { color: fg } : undefined}
            >
              {active && (
                <motion.span
                  layoutId={`status-${row.id}`}
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                  style={{ backgroundColor: bg, borderColor: br }}
                />
              )}
              <span className="relative flex items-center justify-center gap-2">
                <motion.span
                  animate={
                    active
                      ? { scale: [0.4, 1.35, 1], rotate: [-45, 0] }
                      : { scale: 1 }
                  }
                >
                  <Icon className="size-4" aria-hidden="true" />
                </motion.span>
                {label}
              </span>
            </motion.button>
          );
        })}
      </div>

      <motion.button
        type="button"
        onClick={() => onNotify(row)}
        aria-label={`${row.name} bo'yicha shikoyat yuborish`}
        whileHover="wiggle"
        whileTap={{ scale: 0.93 }}
        className="pdp-focus order-3 col-span-full inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-500 transition-colors hover:border-red-500/50 hover:bg-red-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500/50 @4xl:order-none @4xl:col-span-1"
      >
        <motion.span variants={{ wiggle: { rotate: [0, -16, 14, -8, 0] } }}>
          <MessageSquareWarning className="size-4" aria-hidden="true" />
        </motion.span>
        Shikoyat
      </motion.button>
    </motion.li>
  );
});

const TeacherAttendancePage = () => {
  const [notifyStudent, setNotifyStudent] = useState<StudentRow | null>(null);
  const { data: apiGroups = [], isError: groupsError } = useTeacherGroups();
  const [selectedGroup, setGroup] = useState(GROUPS[0] ?? "");
  const [actionError, setActionError] = useState<string | null>(null);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [day, setDay] = useState(String(new Date().getDate()).padStart(2, "0"));
  const [month, setMonth] = useState(MONTHS[new Date().getMonth()]);
  const [year, setYear] = useState(String(new Date().getFullYear()));

  const groupNames = apiGroups.length ? apiGroups.map((g) => g.name) : GROUPS;
  const activeGroupObj =
    apiGroups.find((g) => g.name === selectedGroup) || apiGroups[0];
  const group = activeGroupObj?.name ?? selectedGroup;
  const monthIndex = Math.max(0, MONTHS.indexOf(month));
  const maxDayInMonth = new Date(Number(year), monthIndex + 1, 0).getDate();
  const safeDay = String(Math.min(Number(day) || 1, maxDayInMonth)).padStart(
    2,
    "0",
  );
  const daysInMonth = useMemo(
    () =>
      Array.from({ length: maxDayInMonth }, (_, i) =>
        String(i + 1).padStart(2, "0"),
      ),
    [maxDayInMonth],
  );
  const targetDateIso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${safeDay}`;

  const { data: sheet, isError: attendanceError } = useTeacherAttendanceQuery(
    activeGroupObj?.id ?? null,
    targetDateIso,
  );
  const saveAttendanceMutation = useSaveAttendanceMutation();
  const saveGradeMutation = useSaveGradeMutation();
  const sendParentNotifMutation = useSendParentNotificationMutation();

  const { rows, studentIdMap, parentsMap } = useMemo(() => {
    const idMap: Record<number, string> = {};
    const pMap: Record<
      number,
      Array<{
        id?: number;
        relation: "father" | "mother" | "guardian";
        name: string;
        phone: string;
      }>
    > = {};
    const mapped: StudentRow[] = (sheet?.students ?? []).map((st, idx) => {
      const numericId = idx + 1;
      idMap[numericId] = st.student_id;
      pMap[numericId] = (st.parent_contacts ?? []).map((pc) => ({
        id: pc.id,
        relation: pc.relation,
        name: pc.full_name,
        phone: pc.phone,
      }));
      const statusVal: AttendanceStatus =
        st.status === "Kelgan"
          ? "keldi"
          : st.status === "Sababli"
            ? "sababli"
            : st.status === "Sababsiz"
              ? "sababsiz"
              : "unmarked";
      return {
        id: numericId,
        name: st.name,
        initial: st.initial,
        attendance: st.attendance_percent,
        grade: st.grade,
        status: statusVal,
      };
    });
    return { rows: mapped, studentIdMap: idMap, parentsMap: pMap };
  }, [sheet]);

  const topStudent = rows.length
    ? rows.reduce((a, b) => (b.attendance > a.attendance ? b : a))
    : null;

  const lowStudent = rows.length
    ? rows.reduce((a, b) => (b.attendance < a.attendance ? b : a))
    : null;

  const avgGrade = useMemo(() => {
    if (sheet?.summary.avg_grade && sheet.summary.avg_grade > 0) {
      return Math.round(sheet.summary.avg_grade);
    }
    const graded = rows.filter((r) => r.grade > 0);
    return graded.length
      ? Math.round(graded.reduce((s, r) => s + r.grade, 0) / graded.length)
      : 0;
  }, [sheet, rows]);

  const avgAttendance = useMemo(() => {
    if (typeof sheet?.summary.avg_attendance === "number") {
      return Math.round(sheet.summary.avg_attendance);
    }
    return rows.length
      ? Math.round(rows.reduce((s, r) => s + r.attendance, 0) / rows.length)
      : 0;
  }, [sheet, rows]);

  const handleGradeChange = useCallback(
    async (id: number, score: number) => {
      setActionError(null);
      const realStudentId = studentIdMap[id];
      if (!activeGroupObj || !realStudentId) return;
      try {
        await saveGradeMutation.mutateAsync({
          groupId: activeGroupObj.id,
          payload: {
            student_id: realStudentId,
            title: "Dars bahosi",
            score,
            recorded_date: targetDateIso,
          },
        });
      } catch {
        setActionError("Bahoni saqlashda xatolik yuz berdi.");
      }
    },
    [activeGroupObj, studentIdMap, targetDateIso, saveGradeMutation],
  );

  const handleStatusChange = useCallback(
    async (id: number, status: AttendanceStatus) => {
      setActionError(null);
      setSavedKey(null);
      const realStudentId = studentIdMap[id];
      if (activeGroupObj && realStudentId) {
        try {
          await saveAttendanceMutation.mutateAsync({
            groupId: activeGroupObj.id,
            dateIso: targetDateIso,
            records: [{ student_id: realStudentId, status }],
          });
        } catch {
          setActionError("Davomatni saqlashda xatolik yuz berdi.");
        }
      }
    },
    [activeGroupObj, studentIdMap, targetDateIso, saveAttendanceMutation],
  );

  const currentSheetKey = `${activeGroupObj?.id ?? ""}:${targetDateIso}`;

  const handleFinishAttendance = useCallback(async () => {
    if (!activeGroupObj || !rows.length) return;
    setActionError(null);
    setIsFinalizing(true);
    try {
      const records = rows
        .filter((r) => r.status !== "unmarked")
        .map((r) => ({
          student_id: studentIdMap[r.id],
          status: r.status,
        }))
        .filter(
          (
            rec,
          ): rec is {
            student_id: string;
            status: "keldi" | "sababli" | "sababsiz";
          } => Boolean(rec.student_id),
        );
      if (records.length === 0) {
        setActionError("Kamida bitta o'quvchi davomatini belgilang.");
        setIsFinalizing(false);
        return;
      }
      await saveAttendanceMutation.mutateAsync({
        groupId: activeGroupObj.id,
        dateIso: targetDateIso,
        records,
      });
      setSavedKey(currentSheetKey);
    } catch {
      setActionError("Davomatni yakunlashda xatolik yuz berdi.");
    } finally {
      setIsFinalizing(false);
    }
  }, [
    activeGroupObj,
    rows,
    studentIdMap,
    saveAttendanceMutation,
    targetDateIso,
    currentSheetKey,
  ]);

  const dateColumns = [
    { title: "Kun", items: daysInMonth, value: safeDay, set: setDay },
    { title: "Oy", items: MONTHS, value: month, set: setMonth },
    { title: "Yil", items: YEARS, value: year, set: setYear },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6"
        >
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <motion.span
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={spring}
                className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
              >
                <CalendarCheck className="size-6" aria-hidden="true" />
              </motion.span>
              <h1 className="font-heading text-3xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                Davomat va Baholar
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Popover
                text={group}
                label="Guruhni tanlash"
                popup="listbox"
                className="w-[180px] sm:w-[200px]"
                panelClass=""
              >
                {(close) => (
                  <ul
                    role="listbox"
                    aria-label="Guruhni tanlash"
                    className="max-h-72 overflow-auto"
                  >
                    {groupNames.map((g) => (
                      <li key={g} role="option" aria-selected={g === group}>
                        <Option
                          label={g}
                          selected={g === group}
                          onClick={() => {
                            setGroup(g);
                            close();
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Popover>

              <Popover
                text={`${month} ${day}`}
                label="Sanani tanlash"
                popup="dialog"
                className="w-[180px] sm:w-[200px]"
                panelClass="right-0 w-[min(380px,calc(100vw-24px))]"
              >
                {(close) => (
                  <div className="grid grid-cols-3 gap-3">
                    {dateColumns.map((col) => (
                      <div key={col.title}>
                        <p
                          className={`mb-2 px-2 text-xs font-semibold ${MUTED}`}
                        >
                          {col.title}
                        </p>
                        <ul className="max-h-64 space-y-1 overflow-y-auto overflow-x-hidden">
                          {col.items.map((item) => (
                            <li key={item}>
                              <Option
                                label={item}
                                selected={item === col.value}
                                onClick={() => {
                                  col.set(item);
                                  if (col.title === "Yil") close();
                                }}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </Popover>
            </div>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          {(groupsError || attendanceError || actionError) && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500"
            >
              {actionError ||
                "Davomat ma'lumotlarini yuklab bo'lmadi (server/API xatosi)."}
            </p>
          )}
          <motion.section
            variants={stagger}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5"
          >
            <StatBox
              title="O'rtacha baho"
              value={avgGrade}
              delta={`O'rtacha davomat: ${avgAttendance}%`}
              color={ACCENT}
              deltaColor={ACCENT}
              Icon={TrendingUp}
            />
            <StatBox
              title="Eng yuqori natija"
              value={topStudent?.attendance ?? 0}
              delta=" "
              color="var(--foreground)"
              deltaColor={ACCENT}
              Icon={TrendingUp}
              name={topStudent?.name ?? ""}
            />
            <StatBox
              title="Eng past natija"
              value={lowStudent?.attendance ?? 0}
              delta=" "
              color="#ef4444"
              deltaColor="#f87171"
              Icon={TrendingDown}
              name={lowStudent?.name ?? ""}
            />
          </motion.section>

          <motion.section
            variants={rise}
            className={`${CARD} @container overflow-hidden rounded-[32px]`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                  <Users className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                  Talabalar
                </h2>
              </div>
              <p className={`text-sm ${MUTED}`}>
                Har bir talaba uchun davomat holatini tanlang
              </p>
            </div>

            <div
              aria-hidden="true"
              className={`hidden gap-4 border-t border-[var(--pdp-card-border)] px-5 py-3.5 text-sm font-semibold sm:px-6 @4xl:grid ${COLS} ${MUTED}`}
            >
              {[
                "#",
                "Talaba",
                "O'zlashtirish",
                "Baho (%)",
                "Holat",
                "Amallar",
              ].map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>

            <motion.ul variants={stagger}>
              {rows.map((row, i) => (
                <StudentItem
                  key={row.id}
                  row={row}
                  index={i}
                  onStatusChange={handleStatusChange}
                  onGradeChange={handleGradeChange}
                  onNotify={setNotifyStudent}
                />
              ))}
            </motion.ul>
          </motion.section>
          <Summary rows={rows} />
          <motion.div variants={rise} className="flex justify-end">
            <motion.button
              type="button"
              disabled={!rows.length || isFinalizing}
              onClick={handleFinishAttendance}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className={`${FOCUS} inline-flex h-12 items-center gap-2.5 rounded-xl border px-7 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                savedKey === currentSheetKey
                  ? "border-[#00b533] bg-[#00b533] text-white shadow-[0_6px_20px_-8px_rgba(0,181,51,0.6)]"
                  : "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] hover:border-[#00b533] hover:bg-[#00b533] hover:text-white"
              }`}
            >
              <CheckCircle2 className="size-5" aria-hidden="true" />
              {isFinalizing
                ? "Saqlanmoqda..."
                : savedKey === currentSheetKey
                  ? "Yakunlandi"
                  : "Yakunlash"}
            </motion.button>
          </motion.div>
        </motion.div>

        <ParentNotificationModal
          key={notifyStudent?.id ?? "closed"}
          open={!!notifyStudent}
          student={notifyStudent}
          parents={notifyStudent ? (parentsMap[notifyStudent.id] ?? []) : []}
          onClose={() => setNotifyStudent(null)}
          onSend={async (data) => {
            setActionError(null);
            const realStudentId = notifyStudent
              ? studentIdMap[notifyStudent.id]
              : undefined;
            if (activeGroupObj && realStudentId) {
              try {
                await sendParentNotifMutation.mutateAsync({
                  group_id: activeGroupObj.id,
                  student_id: realStudentId,
                  parent_id: data.parent.id ?? null,
                  template_code: data.templateCode,
                  message: data.message,
                });
              } catch {
                setActionError("Ota-onaga xabar yuborishda xatolik yuz berdi.");
              }
            }
            setNotifyStudent(null);
          }}
        />
      </main>
    </MotionConfig>
  );
};

export default TeacherAttendancePage;
