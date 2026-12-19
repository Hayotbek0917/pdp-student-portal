import { memo, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { HelpCircle, Plus, Play } from "lucide-react";
import { mock } from "./mock";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

type ModuleKey = keyof typeof mock.modules;

const moduleEntries = Object.entries(mock.modules) as [
  ModuleKey,
  (typeof mock.modules)[ModuleKey],
][];

const ModuleCard = memo(function ModuleCard({
  index,
  moduleKey,
  subtitle,
  active,
  onSelect,
  reduce,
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
      className={`pdp-focus group flex w-full items-center justify-between gap-3 rounded-[14px] border
                  px-3.5 py-3 text-left transition-colors duration-200
                  ${
                    reduce
                      ? ""
                      : active
                        ? ""
                        : "hover:border-[var(--pdp-card-hover-br)]"
                  }`}
      style={
        active
          ? {
              backgroundColor: "rgba(34,197,94,0.08)",
              borderColor: "#22c55e",
            }
          : {
              backgroundColor: "var(--pdp-stat-bg)",
              borderColor: "var(--pdp-card-border)",
            }
      }
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="w-6 shrink-0 text-[12px] font-bold tabular-nums"
          style={{
            color: active ? "#4ade80" : "var(--pdp-stat-fg-muted)",
          }}
        >
          {String(index).padStart(2, "0")}
        </span>

        <div className="min-w-0">
          <p
            className="text-[11px] font-bold uppercase tracking-[0.04em]"
            style={{ color: active ? "#4ade80" : "var(--foreground)" }}
          >
            {mock.moduleLabel.replace("{{index}}", String(index))}
          </p>
          <p
            className="mt-0.5 truncate text-[11px] sm:text-[12px]"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {subtitle}
          </p>
        </div>
      </div>

      <span
        className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border px-2.5 py-1.5
                   text-[11px] font-semibold transition-colors"
        style={{
          backgroundColor: active
            ? "rgba(34,197,94,0.16)"
            : "var(--pdp-card-bg)",
          borderColor: active
            ? "rgba(34,197,94,0.35)"
            : "var(--pdp-card-border)",
          color: active ? "#4ade80" : "var(--foreground)",
        }}
      >
        <Play className="size-3 fill-current" />
        {mock.start}
      </span>
    </motion.button>
  );
});

const TeacherMockExamsPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [activeKey, setActiveKey] = useState<ModuleKey>("m1");

  const activeModule = mock.modules[activeKey];

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        {/* Header */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="grid size-8 place-items-center rounded-full border"
                style={{
                  backgroundColor: "rgba(34,197,94,0.12)",
                  borderColor: "rgba(34,197,94,0.3)",
                  color: "#22c55e",
                }}
              >
                <HelpCircle className="size-4" />
              </span>
              <h1
                className="font-heading text-[22px] sm:text-[26px] font-bold tracking-[-0.02em]"
                style={{ color: "var(--foreground)" }}
              >
                {mock.titleBefore}{" "}
                <span className="text-[#22c55e]">{mock.titleAccent}</span>
              </h1>
            </div>
            <p
              className="mt-1 text-[12px] sm:text-[13px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              {mock.subtitle}
            </p>
          </div>

          <button
            type="button"
            className="pdp-focus inline-flex w-fit items-center gap-1.5 rounded-[10px]
                       bg-[#22c55e] px-4 py-2.5 text-[12px] font-semibold text-[#06210f]
                       transition-colors hover:bg-[#16a34a] active:scale-[0.98]"
          >
            <Plus className="size-4" />
            {mock.addQuestion}
          </button>
        </header>

        {/* Content grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          {/* Left: modules */}
          <motion.aside
            variants={listVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex flex-col gap-2.5"
          >
            {moduleEntries.map(([key, mod], idx) => (
              <ModuleCard
                key={key}
                index={idx + 1}
                moduleKey={key}
                subtitle={mod.subtitle}
                active={activeKey === key}
                onSelect={() => setActiveKey(key)}
                reduce={reduce}
              />
            ))}
          </motion.aside>

          {/* Right: question */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="rounded-[16px] border p-4 sm:p-5"
            style={{
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "var(--pdp-card-border)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className="grid size-7 place-items-center rounded-full border"
                  style={{
                    backgroundColor: "rgba(99,102,241,0.14)",
                    borderColor: "rgba(99,102,241,0.3)",
                    color: "#818cf8",
                  }}
                >
                  <HelpCircle className="size-3.5" />
                </span>
                <h2
                  className="font-heading text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--foreground)" }}
                >
                  {mock.questionsTitle}
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-[#4ade80]">
                {mock.questionsCount.replace("{{count}}", "1")}
              </span>
            </div>

            {/* Progress line */}
            <div
              className="mt-3 h-1 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--pdp-card-border)" }}
            >
              <div className="h-full w-1/2 rounded-full bg-[#22c55e]" />
            </div>

            {/* Question text */}
            <p
              className="mt-4 text-[12px] sm:text-[13px] leading-relaxed"
              style={{ color: "var(--foreground)" }}
            >
              {activeModule.q1}
            </p>

            {/* Code block */}
            <pre
              className="mt-3 overflow-x-auto rounded-[12px] border p-4 font-mono text-[11.5px] leading-relaxed"
              style={{
                backgroundColor: "var(--pdp-stat-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--foreground)",
                borderLeft: "3px solid #22c55e",
              }}
            >
              <code>{activeModule.code}</code>
            </pre>
          </motion.section>
        </div>
      </div>
    </main>
  );
};

export default TeacherMockExamsPage;
