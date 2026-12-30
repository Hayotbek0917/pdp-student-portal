// src/pages/teacher/TeacherMockExamsPage.tsx
import { memo, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { HelpCircle, Plus, Play, Code2 } from "lucide-react";
import { mock } from "./mock";
import AddTestModal from "./ui/AddTestModal";
import {
  useAddMockQuestionMutation,
  useCreateMockModuleMutation,
  useTeacherMockModulesQuery,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

type ModuleKey = string;

const ModuleCard = memo(function ModuleCard({
  index,
  active,
  onSelect,
  reduce,
  subtitle,
}: {
  index: number;
  moduleKey: ModuleKey;
  subtitle: string;
  active: boolean;
  onSelect: () => void;
  reduce: boolean;
}) {
  return (
    <motion.button
      type="button"
      variants={itemVariants}
      onClick={onSelect}
      aria-pressed={active}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={SPRING}
      className={`pdp-focus group relative flex w-full items-center justify-between gap-4
                  overflow-hidden rounded-[20px] border px-4 py-4 text-left
                  transition-[border-color,box-shadow,background-color] duration-300
                  focus-visible:outline-2 focus-visible:outline-offset-2
                  focus-visible:outline-[var(--pdp-card-ring)]
                  ${
                    active
                      ? "border-[var(--pdp-lib-accent-fg)]/50 bg-[var(--pdp-lib-accent-soft)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
                      : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"
                  }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/40 to-transparent
                   dark:via-white/15"
      />

      {active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-10 size-40 rounded-full blur-2xl opacity-60"
          style={{
            background:
              "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)",
          }}
        />
      )}

      <div className="relative z-10 flex min-w-0 items-center gap-4">
        <span
          className="w-8 shrink-0 text-sm font-bold tabular-nums"
          style={{
            color: active
              ? "var(--pdp-lib-accent-fg)"
              : "var(--pdp-stat-fg-muted)",
          }}
        >
          {String(index).padStart(2, "0")}
        </span>

        <div className="min-w-0">
          <p
            className="text-sm font-bold uppercase tracking-[0.04em]"
            style={{
              color: active ? "var(--pdp-lib-accent-fg)" : "var(--foreground)",
            }}
          >
            {mock.moduleLabel.replace("{{index}}", String(index))}
          </p>
          <p className="mt-1 truncate text-sm text-[var(--pdp-stat-fg-muted)]">
            {subtitle}
          </p>
        </div>
      </div>

      <span
        className={`relative z-10 inline-flex shrink-0 items-center gap-2 rounded-xl border
                    px-3 py-2 text-sm font-semibold
                    transition-[border-color,color,background-color] duration-300
                    ${
                      active
                        ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)]"
                        : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)]"
                    }`}
      >
        <Play className="size-4 fill-current" aria-hidden="true" />
        {mock.start}
      </span>
    </motion.button>
  );
});

const TeacherMockExamsPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [modalOpen, setModalOpen] = useState(false);
  const { data: apiModules = [], isError: modulesError } =
    useTeacherMockModulesQuery();
  const createModuleMutation = useCreateMockModuleMutation();
  const addQuestionMutation = useAddMockQuestionMutation();
  const [selectedKey, setActiveKey] = useState<string>("");
  const [actionError, setActionError] = useState<string | null>(null);

  const displayModules = apiModules.map((m) => ({
    key: String(m.id),
    subtitle: m.title,
    q1: m.questions[0]?.heading || m.subtitle || "Savol qo'shilmagan",
    code: m.questions[0]?.code_snippet || "",
    count: m.questions.length,
  }));

  const activeModule =
    displayModules.find((m) => m.key === selectedKey) ??
    displayModules[0] ??
    null;

  return (
    <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
      {/* фоновые свечения */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {[
          {
            pos: "-left-32 -top-40",
            color: "var(--pdp-card-glow-a)",
            x: 80,
            y: 50,
          },
          {
            pos: "-bottom-48 -right-32",
            color: "var(--pdp-card-glow-b)",
            x: -70,
            y: -45,
          },
        ].map((b) => (
          <motion.div
            key={b.pos}
            className={`absolute size-[600px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
            style={{
              background: `radial-gradient(closest-side, ${b.color}, transparent)`,
            }}
            animate={
              reduce
                ? undefined
                : { x: [0, b.x, 0], y: [0, b.y, 0], scale: [1, 1.15, 1] }
            }
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 sm:gap-7">
        {/* Header */}
        <motion.header
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <div className="flex items-center gap-4">
              <span
                className="grid size-14 shrink-0 place-items-center rounded-2xl border
                   border-[var(--pdp-lib-accent-fg)]/30
                   bg-[var(--pdp-lib-accent-soft)]
                   text-[var(--pdp-lib-accent-fg)]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
              >
                <HelpCircle className="size-6" aria-hidden="true" />
              </span>
              <h1 className="font-heading text-3xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                {mock.titleBefore}{" "}
                <span className="text-[var(--pdp-lib-accent-fg)]">
                  {mock.titleAccent}
                </span>
              </h1>
            </div>
            <p className="mt-2 text-sm text-[var(--pdp-stat-fg-muted)] sm:text-base">
              {mock.subtitle}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={() => setModalOpen(true)}
            whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={SPRING}
            className="pdp-focus inline-flex h-11 w-fit items-center gap-2 rounded-xl
               border border-[var(--pdp-lib-accent-fg)]/40
               bg-[var(--pdp-lib-accent-soft)] px-5
               text-sm font-semibold text-[var(--pdp-lib-accent-fg)]
               shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]
               transition-[border-color,background-color] duration-300
               hover:border-[var(--pdp-card-hover-br)]
               focus-visible:outline-2 focus-visible:outline-offset-2
               focus-visible:outline-[var(--pdp-card-ring)]"
          >
            <Plus className="size-5" aria-hidden="true" />
            {mock.addQuestion}
          </motion.button>
        </motion.header>

        {/* white line */}
        <span
          aria-hidden
          className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
        {(modulesError || actionError) && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500"
          >
            {actionError ||
              "Mock imtihon modullarini yuklab bo'lmadi (server/API xatosi)."}
          </p>
        )}

        {/* Content grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] lg:gap-6">
          {/* Left: modules */}
          <motion.aside
            variants={listVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex flex-col gap-3.5"
          >
            {displayModules.map((mod, idx) => (
              <ModuleCard
                key={mod.key}
                index={idx + 1}
                moduleKey={mod.key as ModuleKey}
                subtitle={mod.subtitle}
                active={activeModule?.key === mod.key}
                onSelect={() => setActiveKey(mod.key)}
                reduce={reduce}
              />
            ))}
          </motion.aside>

          {/* Right: question */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="group relative overflow-hidden rounded-[32px] p-px"
          >
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center
                           opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              >
                <span
                  className="block size-[180%] shrink-0
                             bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)]
                             animate-[spin_6s_linear_infinite]
                             [animation-play-state:paused] group-hover:[animation-play-state:running]
                             will-change-transform"
                />
              </span>
            )}

            <div className="relative overflow-hidden rounded-[31px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-6 shadow-[var(--pdp-stat-shadow)] transition-[border-color,box-shadow] duration-300 group-hover:border-[var(--pdp-card-hover-br)] group-hover:shadow-[var(--pdp-card-hover-sh)] sm:p-7">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full blur-2xl opacity-45 transition-transform duration-700 group-hover:scale-125"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(99,102,241,0.28), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
              />

              <div className="relative z-10">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      className="grid size-12 place-items-center rounded-xl border"
                      style={{
                        backgroundColor: "rgba(99,102,241,0.14)",
                        borderColor: "rgba(99,102,241,0.3)",
                        color: "#818cf8",
                      }}
                    >
                      <HelpCircle className="size-5" aria-hidden="true" />
                    </span>
                    <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                      {mock.questionsTitle}
                    </h2>
                  </div>
                  <span className="rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3 py-1.5 text-sm font-semibold tabular-nums text-[var(--pdp-lib-accent-fg)]">
                    {mock.questionsCount.replace(
                      "{{count}}",
                      String(activeModule?.count ?? 0),
                    )}
                  </span>
                </div>

                {/* Progress line */}
                <div
                  className="relative mt-4 h-2.5 w-full overflow-hidden rounded-full
                             bg-[var(--pdp-hw-track)]
                             shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={50}
                  aria-label="Savollar progressi"
                >
                  <motion.div
                    className="relative h-full overflow-hidden rounded-full
                               bg-[var(--pdp-lib-accent-fg)]
                               shadow-[0_0_10px_var(--pdp-lib-accent-fg)]"
                    style={{ transformOrigin: "left center" }}
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: 0.5 }}
                    transition={{ duration: 0.8, ease: EASE }}
                  >
                    {!reduce && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                        initial={{ x: "-120%" }}
                        animate={{ x: "380%" }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          repeatDelay: 2,
                          delay: 1.2,
                        }}
                      />
                    )}
                  </motion.div>
                </div>

                {/* Question text */}
                <p className="mt-5 text-base leading-relaxed text-[var(--foreground)] sm:text-lg">
                  {activeModule?.q1 ?? ""}
                </p>

                {/* Code block */}
                <div className="relative mt-4 overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)]">
                  <div className="flex items-center gap-2.5 border-b border-[var(--pdp-card-border)] px-4 py-3">
                    <Code2
                      className="size-4 text-[var(--pdp-lib-accent-fg)]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--pdp-stat-fg-muted)]">
                      Kod
                    </span>
                  </div>
                  <pre
                    className="overflow-x-auto p-5 font-mono text-sm leading-relaxed text-[var(--foreground)]"
                    style={{ borderLeft: "3px solid var(--pdp-lib-accent-fg)" }}
                  >
                    <code>{activeModule?.code ?? ""}</code>
                  </pre>
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      </div>
      <AddTestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        existingModules={displayModules.map((mod) => ({
          key: mod.key,
          label: mod.subtitle,
        }))}
        onSave={async (data) => {
          setActionError(null);
          try {
            let targetModId: number | null = null;
            if (
              data.moduleMode === "existing" &&
              /^\d+$/.test(data.moduleKey)
            ) {
              targetModId = Number(data.moduleKey);
            } else {
              const created = await createModuleMutation.mutateAsync({
                title: data.moduleTitle || "Yangi modul",
              });
              targetModId = created.id;
            }
            if (targetModId) {
              await addQuestionMutation.mutateAsync({
                moduleId: targetModId,
                payload: {
                  heading: data.question,
                  body: data.question,
                  code_snippet: data.code || "",
                },
              });
            }
          } catch {
            setActionError("Savol qo'shishda xatolik yuz berdi.");
          }
          setModalOpen(false);
        }}
      />
    </main>
  );
};

export default TeacherMockExamsPage;
