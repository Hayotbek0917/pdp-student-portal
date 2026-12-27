// AddGroupModal.tsx
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import {
  X,
  Users,
  Clock,
  MapPin,
  BookOpen,
  GraduationCap,
  UserCheck,
  Building2,
  CalendarDays,
  Check,
  Save,
  RotateCcw,
} from "lucide-react";

export interface GroupDraft {
  id?: number;
  name: string;
  category: string;
  course_id: number;
  branch_name: string;
  room: string;
  days: string;
  weekdays: number[];
  time: string;
  students_count: number;
  progress: number;
  main_teacher_name: string;
  support_teacher_name: string;
}

const CATEGORIES = [
  "Frontend Development",
  "Backend Development",
  "Mobile Development",
  "Data Science",
  "Design",
  "DevOps",
  "English",
  "Matematika",
];

const BRANCHES = [
  "PDP Academy — Chilonzor filiali",
  "PDP Academy — Yunusobod filiali",
  "PDP Academy — Mirzo Ulug'bek filiali",
  "PDP Academy — Sergeli filiali",
];

const WEEKDAYS: { id: number; short: string; full: string }[] = [
  { id: 0, short: "Du", full: "Dushanba" },
  { id: 1, short: "Se", full: "Seshanba" },
  { id: 2, short: "Cho", full: "Chorshanba" },
  { id: 3, short: "Pa", full: "Payshanba" },
  { id: 4, short: "Ju", full: "Juma" },
  { id: 5, short: "Sha", full: "Shanba" },
];

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

function joinDays(ids: number[]) {
  const sorted = [...ids].sort((a, b) => a - b);
  return sorted.map((id) => WEEKDAYS.find((w) => w.id === id)?.full).join(", ");
}

const Field = ({
  label,
  icon,
  children,
  hint,
  error,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  hint?: string;
  error?: string;
}) => (
  <div className="space-y-1.5">
    <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--settings-text-muted)]">
      <span className="text-[#00b533]">{icon}</span>
      {label}
    </label>
    {children}
    {error ? (
      <p className="text-[11px] font-semibold text-red-500">{error}</p>
    ) : hint ? (
      <p className="text-[11px] text-[var(--settings-text-muted)] opacity-70">
        {hint}
      </p>
    ) : null}
  </div>
);

const Input = ({
  value,
  onChange,
  placeholder,
  type = "text",
  hasError,
}: {
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  hasError?: boolean;
}) => (
  <input
    type={type}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className={`w-full rounded-[12px] border bg-[var(--settings-card)] px-3 py-2.5 text-sm
                text-[var(--settings-text)] outline-none transition-all
                placeholder:text-[var(--settings-text-muted)]/60
                focus:border-[#00b533] focus:ring-4 focus:ring-[#00b533]/10
                ${
                  hasError
                    ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/10"
                    : "border-[var(--settings-border)]"
                }`}
  />
);

const Select = ({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full appearance-none rounded-[12px] border border-[var(--settings-border)]
                 bg-[var(--settings-card)] px-3 py-2.5 pr-9 text-sm text-[var(--settings-text)]
                 outline-none transition-all focus:border-[#00b533] focus:ring-4 focus:ring-[#00b533]/10"
    >
      <option value="" disabled>
        {placeholder ?? "Tanlang"}
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--settings-text-muted)]">
      ▾
    </span>
  </div>
);

export default function AddGroupModal({
  open = true,
  onClose,
  initial,
}: {
  open?: boolean;
  onClose?: () => void;
  initial?: Partial<GroupDraft>;
}) {
  const [draft, setDraft] = useState<GroupDraft>({
    name: initial?.name ?? "",
    category: initial?.category ?? "",
    course_id: initial?.course_id ?? 1,
    branch_name: initial?.branch_name ?? BRANCHES[0],
    room: initial?.room ?? "",
    days: initial?.days ?? "",
    weekdays: initial?.weekdays ?? [],
    time: initial?.time ?? "19:00 - 21:00",
    students_count: initial?.students_count ?? 0,
    progress: initial?.progress ?? 0,
    main_teacher_name: initial?.main_teacher_name ?? "",
    support_teacher_name: initial?.support_teacher_name ?? "",
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!draft.name.trim()) e.name = "Guruh nomi kiritilishi shart";
    if (!draft.category) e.category = "Kategoriya tanlanishi shart";
    if (draft.weekdays.length === 0) e.weekdays = "Kamida bitta kun tanlang";
    if (!draft.room.trim()) e.room = "Xona kiritilishi shart";
    if (!draft.main_teacher_name.trim())
      e.main_teacher_name = "Asosiy o'qituvchi kiritilishi shart";
    return e;
  }, [draft]);

  const isValid = Object.keys(errors).length === 0;

  const update = <K extends keyof GroupDraft>(key: K, value: GroupDraft[K]) => {
    setDraft((d) => ({
      ...d,
      [key]: value,
      ...(key === "weekdays" ? { days: joinDays(value as number[]) } : {}),
    }));
  };

  const toggleDay = (id: number) => {
    const next = draft.weekdays.includes(id)
      ? draft.weekdays.filter((d) => d !== id)
      : [...draft.weekdays, id];
    update("weekdays", next);
    setTouched((t) => ({ ...t, weekdays: true }));
  };

  const handleSubmit = () => {
    setTouched({
      name: true,
      category: true,
      weekdays: true,
      room: true,
      main_teacher_name: true,
    });
    if (!isValid) return;
    // Заглушка: тут будет POST /groups
    console.log("AddGroup payload:", draft);
    onClose?.();
  };

  const reset = () => {
    setDraft({
      name: "",
      category: "",
      course_id: 1,
      branch_name: BRANCHES[0],
      room: "",
      days: "",
      weekdays: [],
      time: "19:00 - 21:00",
      students_count: 0,
      progress: 0,
      main_teacher_name: "",
      support_teacher_name: "",
    });
    setTouched({});
  };

  if (typeof document === "undefined") return null;

  const content = (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-group-title"
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 18 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden
                       rounded-[28px] border border-[var(--settings-border)]
                       bg-[var(--settings-bg)] text-[var(--settings-text)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--settings-border)] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-[14px] bg-[#00b533]/10 text-[#00b533] ring-1 ring-inset ring-white/10">
                  <GraduationCap className="size-5" />
                </span>
                <div>
                  <h2
                    id="add-group-title"
                    className="text-lg font-extrabold tracking-tight sm:text-xl"
                  >
                    Yangi guruh qo'shish
                  </h2>
                  <p className="text-xs text-[var(--settings-text-muted)]">
                    Guruh ma'lumotlarini to'ldiring
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="inline-flex size-9 items-center justify-center rounded-full
                           bg-black/5 text-[var(--settings-text-muted)] transition-colors
                           hover:bg-black/10 hover:text-[var(--settings-text)] dark:bg-white/10 dark:hover:bg-white/20"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Body */}
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 sm:p-6 lg:grid-cols-[1fr_320px]">
              {/* LEFT: form */}
              <div className="space-y-5">
                <Field
                  label="Guruh nomi"
                  icon={<BookOpen className="size-3.5" />}
                  error={touched.name ? errors.name : undefined}
                >
                  <Input
                    value={draft.name}
                    onChange={(v) => update("name", v)}
                    placeholder="Frontend N32"
                    hasError={Boolean(touched.name && errors.name)}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Kategoriya"
                    icon={<GraduationCap className="size-3.5" />}
                    error={touched.category ? errors.category : undefined}
                  >
                    <Select
                      value={draft.category}
                      onChange={(v) => update("category", v)}
                      options={CATEGORIES}
                      placeholder="Kategoriyani tanlang"
                    />
                  </Field>

                  <Field
                    label="Kurs ID"
                    icon={<BookOpen className="size-3.5" />}
                  >
                    <Input
                      type="number"
                      value={draft.course_id}
                      onChange={(v) => update("course_id", Number(v) || 0)}
                    />
                  </Field>
                </div>

                <Field label="Filial" icon={<Building2 className="size-3.5" />}>
                  <Select
                    value={draft.branch_name}
                    onChange={(v) => update("branch_name", v)}
                    options={BRANCHES}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Xona"
                    icon={<MapPin className="size-3.5" />}
                    error={touched.room ? errors.room : undefined}
                  >
                    <Input
                      value={draft.room}
                      onChange={(v) => update("room", v)}
                      placeholder="Xona 302"
                      hasError={Boolean(touched.room && errors.room)}
                    />
                  </Field>

                  <Field label="Vaqt" icon={<Clock className="size-3.5" />}>
                    <Input
                      value={draft.time}
                      onChange={(v) => update("time", v)}
                      placeholder="19:00 - 21:00"
                    />
                  </Field>
                </div>

                <Field
                  label="Kunlar"
                  icon={<CalendarDays className="size-3.5" />}
                  error={touched.weekdays ? errors.weekdays : undefined}
                  hint="Bir nechta kunni tanlash mumkin"
                >
                  <div className="flex flex-wrap gap-1.5">
                    {WEEKDAYS.map((w) => {
                      const active = draft.weekdays.includes(w.id);
                      return (
                        <motion.button
                          key={w.id}
                          type="button"
                          onClick={() => toggleDay(w.id)}
                          whileTap={{ scale: 0.92 }}
                          transition={SPRING}
                          aria-pressed={active}
                          title={w.full}
                          className={`inline-flex min-w-[44px] items-center justify-center rounded-[10px]
                                      border px-2.5 py-2 text-xs font-bold transition-colors
                                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40
                                      ${
                                        active
                                          ? "border-[#00b533] bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                                          : "border-[var(--settings-border)] bg-[var(--settings-card)] text-[var(--settings-text-muted)] hover:border-[#00b533]/50 hover:text-[#00b533]"
                                      }`}
                        >
                          {w.short}
                        </motion.button>
                      );
                    })}
                  </div>
                </Field>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field
                    label="Asosiy o'qituvchi"
                    icon={<UserCheck className="size-3.5" />}
                    error={
                      touched.main_teacher_name
                        ? errors.main_teacher_name
                        : undefined
                    }
                  >
                    <Input
                      value={draft.main_teacher_name}
                      onChange={(v) => update("main_teacher_name", v)}
                      placeholder="Fedya Baxromov"
                      hasError={Boolean(
                        touched.main_teacher_name && errors.main_teacher_name,
                      )}
                    />
                  </Field>

                  <Field
                    label="Yordamchi o'qituvchi"
                    icon={<Users className="size-3.5" />}
                  >
                    <Input
                      value={draft.support_teacher_name}
                      onChange={(v) => update("support_teacher_name", v)}
                      placeholder="Dilshod Rahimov"
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field
                    label="O'quvchilar soni"
                    icon={<Users className="size-3.5" />}
                  >
                    <Input
                      type="number"
                      value={draft.students_count}
                      onChange={(v) =>
                        update("students_count", Math.max(0, Number(v) || 0))
                      }
                    />
                  </Field>
                  <Field
                    label="Progress (%)"
                    icon={<Check className="size-3.5" />}
                  >
                    <Input
                      type="number"
                      value={draft.progress}
                      onChange={(v) =>
                        update(
                          "progress",
                          Math.min(100, Math.max(0, Number(v) || 0)),
                        )
                      }
                    />
                  </Field>
                </div>
              </div>

              {/* RIGHT: live preview */}
              <aside className="lg:sticky lg:top-0 h-fit">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--settings-text-muted)]">
                  Ko'rinishi
                </p>
                <motion.div
                  layout
                  className="rounded-[22px] border border-[var(--settings-border)]
                             bg-[var(--settings-card)] p-4
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
                >
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#00b533]">
                        {draft.category || "Kategoriya"}
                      </p>
                      <h3 className="mt-0.5 truncate text-base font-extrabold tracking-tight">
                        {draft.name || "Guruh nomi"}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#00b533]/10 px-2 py-0.5 text-[10px] font-bold text-[#00b533]">
                      {draft.progress}%
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-[var(--settings-text-muted)]">
                    <p className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5 text-[#00b533]" />
                      {draft.time || "—"}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-[#00b533]" />
                      {draft.room || "Xona"}
                    </p>
                    <p className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5 text-[#00b533]" />
                      {draft.students_count} nafar o'quvchi
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {WEEKDAYS.map((w) => {
                      const active = draft.weekdays.includes(w.id);
                      return (
                        <span
                          key={w.id}
                          className={`inline-flex size-6 items-center justify-center rounded-md text-[10px] font-bold ${
                            active
                              ? "bg-[#00b533] text-white"
                              : "bg-[var(--settings-bg)] text-[var(--settings-text-muted)]/50"
                          }`}
                        >
                          {w.short}
                        </span>
                      );
                    })}
                  </div>

                  <div className="mt-3 space-y-1 border-t border-[var(--settings-border)] pt-3 text-[11px]">
                    <p className="truncate">
                      <span className="text-[var(--settings-text-muted)]">
                        Asosiy:{" "}
                      </span>
                      <span className="font-semibold">
                        {draft.main_teacher_name || "—"}
                      </span>
                    </p>
                    <p className="truncate">
                      <span className="text-[var(--settings-text-muted)]">
                        Yordamchi:{" "}
                      </span>
                      <span className="font-semibold">
                        {draft.support_teacher_name || "—"}
                      </span>
                    </p>
                    <p className="truncate">
                      <span className="text-[var(--settings-text-muted)]">
                        Filial:{" "}
                      </span>
                      <span className="font-semibold">{draft.branch_name}</span>
                    </p>
                  </div>
                </motion.div>
              </aside>
            </div>

            {/* Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--settings-border)] px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-[12px] px-3 py-2 text-sm font-semibold
                           text-[var(--settings-text-muted)] transition-colors hover:text-[var(--settings-text)]"
              >
                <RotateCcw className="size-4" />
                Tozalash
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[12px] border border-[var(--settings-border)] bg-[var(--settings-card)]
                             px-4 py-2 text-sm font-semibold text-[var(--settings-text)]
                             transition-colors hover:border-[#00b533] hover:text-[#00b533]"
                >
                  Bekor qilish
                </button>
                <motion.button
                  type="button"
                  onClick={handleSubmit}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING}
                  disabled={!isValid}
                  className={`inline-flex items-center gap-2 rounded-[12px] px-4 py-2 text-sm font-bold text-white
                              transition-colors ${
                                isValid
                                  ? "bg-[#00b533] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.3)] hover:bg-[#00992b]"
                                  : "cursor-not-allowed bg-gray-400/60 dark:bg-white/10"
                              }`}
                >
                  <Save className="size-4" />
                  Guruhni saqlash
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return createPortal(
    <MotionConfig reducedMotion="user">{content}</MotionConfig>,
    document.body,
  );
}
