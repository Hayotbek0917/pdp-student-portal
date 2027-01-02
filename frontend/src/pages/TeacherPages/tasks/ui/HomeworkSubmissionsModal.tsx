import { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Paperclip,
  Loader2,
  Save,
  ClipboardCheck,
} from "lucide-react";
import {
  useGradeSubmissionMutation,
  useTeacherHomeworkSubmissionsQuery,
} from "../../../../features/teacher-dashboard/models/teacherDashboard.queries";
import { safeUrl } from "../../../../shared/utils/safeUrl";
import type { TeacherHomeworkSubmissionItem } from "../../../../features/teacher-dashboard/types/teacherDashboard-types";

const EASE = [0.22, 1, 0.36, 1] as const;

const STATUS_BADGE: Record<
  TeacherHomeworkSubmissionItem["status"],
  { label: string; cls: string }
> = {
  not_submitted: {
    label: "Topshirmagan",
    cls: "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)]",
  },
  pending: {
    label: "Tekshirilmoqda",
    cls: "border-amber-500/35 bg-amber-500/12 text-amber-400",
  },
  checked: {
    label: "Baholandi",
    cls: "border-[#00b533]/35 bg-[#00b533]/12 text-[#26ae4d]",
  },
  needs_revision: {
    label: "Qayta ishlash",
    cls: "border-red-500/35 bg-red-500/12 text-red-400",
  },
};

function SubmissionRow({
  sub,
  maxScore,
}: {
  sub: TeacherHomeworkSubmissionItem;
  maxScore: number;
}) {
  const gradeMutation = useGradeSubmissionMutation();
  const [score, setScore] = useState<string>(
    sub.score !== null ? String(sub.score) : "",
  );
  const [status, setStatus] = useState<"checked" | "needs_revision">(
    sub.status === "needs_revision" ? "needs_revision" : "checked",
  );
  const [comment, setComment] = useState<string>(sub.teacher_comment || "");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const badge = STATUS_BADGE[sub.status] ?? STATUS_BADGE.not_submitted;

  const handleSave = async () => {
    if (!sub.submission_id) return;
    setMsg(null);
    const numScore = Math.max(0, Math.min(maxScore, Number(score) || 0));
    try {
      await gradeMutation.mutateAsync({
        submissionId: sub.submission_id,
        payload: {
          score: numScore,
          status,
          teacher_comment: comment.trim(),
        },
      });
      setMsg({ type: "ok", text: "Saqlandi!" });
    } catch {
      setMsg({ type: "err", text: "Saqlashda xatolik." });
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-xs font-bold">
            {sub.student_initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {sub.student_name}
            </p>
            {sub.submitted_at && (
              <p className="text-[11px] text-[var(--pdp-stat-fg-muted)]">
                Topshirildi:{" "}
                {new Date(sub.submitted_at).toLocaleString("uz-UZ", {
                  day: "2-digit",
                  month: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            )}
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
        >
          {sub.status === "checked" && <CheckCircle2 className="size-3" />}
          {badge.label}
        </span>
      </div>

      {/* Student artifacts */}
      {(sub.submission_url || sub.file_url || sub.comment) && (
        <div className="mt-3 space-y-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]/70 p-3 text-xs">
          {sub.comment && (
            <p className="break-words text-[var(--foreground)]/85">
              <span className="font-semibold">Izoh: </span>
              {sub.comment}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {safeUrl(sub.submission_url) && (
              <a
                href={safeUrl(sub.submission_url) ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 font-medium text-[#00b533] hover:border-[#00b533]/50"
              >
                Havola <ExternalLink className="size-3" />
              </a>
            )}
            {safeUrl(sub.file_url) && (
              <a
                href={safeUrl(sub.file_url) ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 font-medium text-[var(--foreground)] hover:border-[#00b533]/50"
              >
                <Paperclip className="size-3" /> Faylni ochish
              </a>
            )}
          </div>
        </div>
      )}

      {/* Grading controls */}
      {sub.submission_id && (
        <div className="mt-3 flex flex-wrap items-end gap-2.5">
          <div className="w-24">
            <label className="mb-1 block text-[11px] text-[var(--pdp-stat-fg-muted)]">
              Ball (0–{maxScore})
            </label>
            <input
              type="number"
              min={0}
              max={maxScore}
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2.5 text-xs font-semibold focus:border-[#00b533] focus:outline-none"
            />
          </div>

          <div className="w-36">
            <label className="mb-1 block text-[11px] text-[var(--pdp-stat-fg-muted)]">
              Holat
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as "checked" | "needs_revision")
              }
              className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2 text-xs focus:border-[#00b533] focus:outline-none"
            >
              <option value="checked">Tekshirilgan</option>
              <option value="needs_revision">Qayta ishlash</option>
            </select>
          </div>

          <div className="min-w-[160px] flex-1">
            <label className="mb-1 block text-[11px] text-[var(--pdp-stat-fg-muted)]">
              O&apos;qituvchi izohi
            </label>
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Masalan: Yaxshi bajarilgan!"
              className="h-9 w-full rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2.5 text-xs focus:border-[#00b533] focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={gradeMutation.isPending}
            onClick={handleSave}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#00b533] px-3.5 text-xs font-semibold text-white transition hover:bg-[#00a12d] disabled:opacity-50"
          >
            {gradeMutation.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Saqlash
          </button>

          {msg && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                msg.type === "ok" ? "text-[#26ae4d]" : "text-red-400"
              }`}
            >
              {msg.type === "err" && <AlertCircle className="size-3.5" />}
              {msg.text}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default function HomeworkSubmissionsModal({
  homeworkId,
  onClose,
}: {
  homeworkId: number | null;
  onClose: () => void;
}) {
  const reduce = Boolean(useReducedMotion());
  const { data, isLoading } = useTeacherHomeworkSubmissionsQuery(homeworkId);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {homeworkId !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={reduce ? undefined : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--pdp-card-border)] px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#00b533]">
                  <ClipboardCheck className="size-5" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-bold text-[var(--foreground)] sm:text-lg">
                    {data?.homework.title ?? "Topshiriqlarni tekshirish"}
                  </h2>
                  {data?.homework && (
                    <p className="text-xs text-[var(--pdp-stat-fg-muted)]">
                      {data.homework.group_name} · Max: {data.homework.max_score}{" "}
                      ball
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--pdp-card-border)] text-[var(--pdp-stat-fg-muted)] transition hover:text-[var(--foreground)]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5 sm:p-6">
              {isLoading ? (
                <div className="flex h-40 items-center justify-center gap-2 text-sm text-[var(--pdp-stat-fg-muted)]">
                  <Loader2 className="size-4 animate-spin text-[#00b533]" />
                  Yuklanmoqda...
                </div>
              ) : (data?.submissions ?? []).length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--pdp-stat-fg-muted)]">
                  Bu guruhda o&apos;quvchilar topilmadi.
                </p>
              ) : (
                (data?.submissions ?? []).map((sub) => (
                  <SubmissionRow
                    key={sub.student_id}
                    sub={sub}
                    maxScore={data?.homework.max_score ?? 100}
                  />
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
