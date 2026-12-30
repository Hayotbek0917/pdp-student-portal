// i18nProfilePage.tsx
import { useState, useRef, type ChangeEvent, type ReactNode } from "react";
import { isAxiosError } from "axios";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import certificate from "../../../shared/assets/images/certificate.jpg";

import NumberFlow from "@number-flow/react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  Edit3,
  Camera,
  Briefcase,
  Lock,
  Eye,
  X,
  type LucideIcon,
  CreditCard,
  LogOut,
  Loader2,
  User2,
  Plus,
  Check,
  Pencil,
  AlertCircle,
  Send,
  Trash2,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../../features/auth/api/auth.api";
import {
  useCertificatesQuery,
  useDeleteAvatarMutation,
  useStudentProfileQuery,
  useUpdateStudentSettingsMutation,
  useUploadAvatarMutation,
  type StudentProfileResponse,
} from "../../../shared/api/queries/student.queries";
import type { CertificateItem } from "../../../shared/api/student.api";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

// ─── Umumiy karta (Apple glass) ───
function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={rise}
      className={`group relative min-w-0 overflow-hidden rounded-[28px]
                  border border-[var(--settings-border)]
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  bg-[var(--settings-card)] p-5 sm:p-6
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                  before:pointer-events-none before:absolute before:inset-0
                  before:rounded-[inherit]
                  before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                  after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                  after:h-px after:bg-gradient-to-r after:from-transparent
                  after:via-white/25 after:to-transparent
                  ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[900ms] ease-out
                     group-hover:translate-x-[340%] motion-reduce:hidden"
        />
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>
      <div className="relative z-20">{children}</div>
    </motion.section>
  );
}

function BillingBlock({ balanceValue }: { balanceValue: number }) {
  const { t } = useLazyTranslation("studentProfile");

  return (
    <div className="mt-6 border-t border-[var(--settings-border)] pt-6">
      <Link to="/payment">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
          <CreditCard className="size-5 text-[#00b533]" /> {t("billing.title")}
        </h3>

        <p
          className="mt-1 text-[clamp(1.5rem,7vw,3rem)] font-bold tabular-nums
                      tracking-[-0.03em] text-[#00b533]
                      [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_6px_18px_rgba(0,0,0,0.16)]"
        >
          <NumberFlow
            value={Number.isFinite(balanceValue) ? balanceValue : 0}
            format={{ style: "currency", currency: "UZS" }}
          />
        </p>
      </Link>
    </div>
  );
}

const ALLOWED_AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

function HeroCard({ profile }: { profile: StudentProfileResponse | null }) {
  const { t } = useLazyTranslation("studentProfile");
  const authUser = useAuthStore((s) => s.user);
  const uploadAvatarMutation = useUploadAvatarMutation();
  const deleteAvatarMutation = useDeleteAvatarMutation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const isAvatarBusy =
    uploadAvatarMutation.isPending || deleteAvatarMutation.isPending;

  const displayName = profile?.name || authUser?.full_name || "";
  const displayRole = profile?.role_title || "";
  const displayBio = profile?.bio || "";
  const balanceValue = Number(profile?.balance_uzs ?? 0);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setAvatarError(null);

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setAvatarError("Faqat JPG, PNG yoki WEBP rasm yuklang.");
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarError("Rasm hajmi 5 MB dan oshmasligi kerak.");
      return;
    }

    try {
      await uploadAvatarMutation.mutateAsync(file);
    } catch (err: unknown) {
      const msg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setAvatarError(msg || "Rasm yuklashda xatolik yuz berdi.");
    }
  };

  const handleAvatarDelete = async () => {
    if (!profile?.avatar_url || isAvatarBusy) return;
    setAvatarError(null);
    try {
      await deleteAvatarMutation.mutateAsync();
    } catch (err: unknown) {
      const msg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setAvatarError(msg || "Rasmni o'chirishda xatolik yuz berdi.");
    }
  };

  return (
    <Card className="shadow-lg">
      <div
        className="-mx-5 -mt-5 h-28 bg-gradient-to-br from-[#00b533]/30 via-[#00b533]/10 to-transparent
                      sm:-mx-6 sm:-mt-6 sm:h-36"
      />

      <div className="-mt-14 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-end sm:text-left">
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => !isAvatarBusy && fileInputRef.current?.click()}
            disabled={isAvatarBusy}
            aria-label={
              profile?.avatar_url ? "Rasmni o'zgartirish" : "Rasm qo'yish"
            }
            title={
              profile?.avatar_url ? "Rasmni o'zgartirish" : "Rasm qo'yish"
            }
            className="flex size-28 items-center justify-center overflow-hidden rounded-full
                       border-4 border-[#00b533] bg-[var(--settings-card)]
                       ring-1 ring-white/20 dark:ring-white/10
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_14px_rgba(0,0,0,0.18)]
                       transition-opacity hover:opacity-90 disabled:opacity-70
                       cursor-pointer sm:size-32"
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="size-full object-cover"
              />
            ) : (
              <User className="size-14 text-gray-400" />
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
            className="hidden"
          />
          {profile?.avatar_url && (
            <motion.button
              type="button"
              onClick={handleAvatarDelete}
              disabled={isAvatarBusy}
              aria-label="Rasmni o'chirish"
              title="Rasmni o'chirish"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={SPRING}
              className="absolute bottom-0 left-0 rounded-full bg-red-600 p-2.5 text-white
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.22)]
                         hover:bg-red-700 disabled:opacity-60"
            >
              {deleteAvatarMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
            </motion.button>
          )}
          <motion.button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAvatarBusy}
            aria-label={t("hero.changeAvatarAria")}
            title={
              profile?.avatar_url ? "Rasmni o'zgartirish" : "Rasm qo'yish"
            }
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={SPRING}
            className="absolute bottom-0 right-0 rounded-full bg-[#00b533] p-2.5 text-white
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.22)]
                       hover:bg-[#00992b] disabled:opacity-60"
          >
            {uploadAvatarMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Camera className="size-4" />
            )}
          </motion.button>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="break-words [overflow-wrap:anywhere] text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            {displayName}
          </h2>
          <p className="font-semibold text-[#00b533]">{displayRole}</p>
        </div>
        <Link to="/settings" className="shrink-0">
          <Button
            variant="secondary"
            className="shrink-0 gap-2 rounded-[14px] px-4 py-2.5
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]"
          >
            <Edit3 className="size-4" /> {t("hero.edit")}
          </Button>
        </Link>
      </div>

      {avatarError && (
        <p
          role="alert"
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-red-500"
        >
          <AlertCircle className="size-3.5 shrink-0" />
          {avatarError}
        </p>
      )}

      <p
        className="mt-4 break-words text-center text-sm leading-relaxed
                    text-[var(--settings-text-muted)] sm:text-left"
      >
        {displayBio}
      </p>

      <BillingBlock balanceValue={balanceValue} />
    </Card>
  );
}

function CertificatesSection({ studentName }: { studentName: string }) {
  const { t } = useLazyTranslation("studentProfile");
  const { data: certificates = [], isLoading } = useCertificatesQuery();
  const [selected, setSelected] = useState<CertificateItem | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const open = (cert: CertificateItem) => {
    setSelected(cert);
    dialog.current?.showModal();
  };

  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
        <Award className="size-5 text-[#00b533]" /> {t("certificates.title")}
      </h3>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton height={220} borderRadius={20} />
          <Skeleton height={220} borderRadius={20} />
        </div>
      ) : certificates.length === 0 ? (
        <p className="py-6 text-center text-sm text-[var(--settings-text-muted)]">
          Sertifikatlar hali mavjud emas.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {certificates.map((c) => {
            const unlocked = c.progress === 100;
            const imgSrc = c.certificate_url || certificate;
            return (
              <motion.button
                key={c.id}
                type="button"
                onClick={unlocked ? () => open(c) : undefined}
                aria-disabled={!unlocked}
                aria-label={
                  unlocked
                    ? t("certificates.openAria", { title: c.title })
                    : t("certificates.lockedAria", { title: c.title })
                }
                whileHover={unlocked ? { y: -4 } : undefined}
                whileTap={
                  unlocked ? { scale: 0.97 } : { x: [0, -6, 6, -4, 4, 0] }
                }
                transition={SPRING}
                className={`relative min-w-0 overflow-hidden rounded-[20px] border-2
                            bg-[var(--settings-bg)] p-2
                            ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.08)]
                            ${
                              unlocked
                                ? "border-[#00b533]"
                                : "cursor-not-allowed border-[var(--settings-border)]"
                            }`}
              >
                <div
                  className="relative flex h-full min-h-52 items-center justify-center
                                overflow-hidden rounded-[14px]
                                border border-dashed border-[var(--settings-border)]
                                bg-[var(--settings-card)] p-3"
                >
                  <img
                    src={imgSrc}
                    alt={c.title}
                    loading="lazy"
                    draggable={false}
                    className={`h-full max-h-44 w-full object-contain transition-all duration-500
                      ${
                        unlocked
                          ? "opacity-100 drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
                          : "select-none opacity-40 blur-[6px] grayscale"
                      }`}
                  />

                  {!unlocked && (
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center gap-2
                                    bg-[var(--settings-card)]/40 p-4 text-center"
                    >
                      <span
                        className="rounded-full border border-[var(--settings-border)]
                                       bg-[var(--settings-card)] p-3
                                       ring-1 ring-white/10 dark:ring-white/[0.06]
                                       shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.16)]"
                      >
                        <Lock className="size-5" />
                      </span>
                      <p className="break-words text-sm font-bold">{c.title}</p>
                      <p className="text-xs text-[var(--settings-text-muted)]">
                        {t("certificates.lockedHint")}
                      </p>
                    </div>
                  )}

                  {unlocked && (
                    <span
                      className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2
                                     items-center gap-1.5 rounded-full
                                     bg-[var(--settings-card)]/90 px-3 py-1
                                     text-xs font-semibold text-[#00b533]
                                     ring-1 ring-white/20 backdrop-blur-md
                                     shadow-[0_2px_8px_rgba(0,0,0,0.16)]"
                    >
                      <Eye className="size-3.5" /> {t("certificates.view")}
                    </span>
                  )}
                </div>

                <p className="mt-2 truncate px-1 text-left text-sm font-bold tracking-[-0.01em]">
                  {c.title}
                </p>
              </motion.button>
            );
          })}
        </div>
      )}

      <dialog
        ref={dialog}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[28px]
                   border-4 border-[#00b533] bg-[var(--settings-card)] p-6
                   text-center text-[var(--settings-text)]
                   ring-1 ring-inset ring-white/20
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_20px_60px_rgba(0,0,0,0.35)]
                   backdrop:bg-black/60 backdrop:backdrop-blur-md"
      >
        <button
          type="button"
          aria-label={t("certificates.close")}
          onClick={() => dialog.current?.close()}
          className="ml-auto block p-1"
        >
          <X className="size-5" />
        </button>
        <img
          src={selected?.certificate_url || certificate}
          alt={selected?.title ?? t("certificates.certificateAlt")}
          className="mx-auto max-h-56 w-full object-contain
                     drop-shadow-[0_8px_20px_rgba(0,0,0,0.22)]"
        />
        <p className="mt-4 text-2xl font-bold tracking-[-0.02em]">
          {selected?.title}
        </p>
        <p className="mt-2 text-[var(--settings-text-muted)]">{studentName}</p>
      </dialog>
    </Card>
  );
}

function SkillsSection({ initialSkills }: { initialSkills: string[] }) {
  const { t } = useLazyTranslation("studentProfile");
  const updateSettingsMutation = useUpdateStudentSettingsMutation();
  const [draftSkills, setDraftSkills] = useState<string[] | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);

  const skills = draftSkills ?? initialSkills;

  const persistSkills = async (next: string[]) => {
    setSaveError(null);
    setDraftSkills(next);
    try {
      await updateSettingsMutation.mutateAsync({ skills: next });
      setDraftSkills(null);
    } catch {
      setSaveError("Ko'nikmalarni saqlashda xatolik yuz berdi.");
    }
  };

  const addSkill = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (skills.includes(trimmed)) {
      setDraft("");
      return;
    }
    const next = [...skills, trimmed];
    setDraft("");
    void persistSkills(next);
  };

  const removeSkill = (skill: string) => {
    const next = skills.filter((s) => s !== skill);
    void persistSkills(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
    if (e.key === "Backspace" && draft === "" && skills.length > 0) {
      removeSkill(skills[skills.length - 1]);
    }
  };

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-bold tracking-[-0.01em]">
          <Briefcase className="size-5 text-[#00b533]" /> {t("skills.title")}
        </h3>
        <motion.button
          type="button"
          onClick={() => {
            setEditing((v) => !v);
            setDraft("");
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          transition={SPRING}
          aria-label={editing ? t("skills.editClose") : t("skills.editOpen")}
          aria-pressed={editing}
          className={`inline-flex size-8 items-center justify-center rounded-[10px]
                      border border-[var(--settings-border)]
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      transition-colors
                      ${
                        editing
                          ? "bg-[#00b533] text-white hover:bg-[#00992b]"
                          : "bg-[var(--settings-bg)] text-[var(--settings-text-muted)] hover:text-[#00b533] hover:border-[#00b533]/40"
                      }
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/40`}
        >
          {editing ? (
            <Check className="size-4" />
          ) : (
            <Pencil className="size-4" />
          )}
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <motion.span
            key={skill}
            layout
            whileHover={{ y: -3 }}
            transition={SPRING}
            className="group inline-flex items-center gap-1.5 rounded-[12px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-bg)] px-3 py-1.5 text-sm font-medium
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.08)]"
          >
            {skill}
            {editing && (
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={t("skills.removeAria", { skill })}
                className="rounded-full p-0.5 text-[var(--settings-text-muted)]
                           transition-colors hover:bg-red-500/10 hover:text-red-500"
              >
                <X className="size-3" />
              </button>
            )}
          </motion.span>
        ))}

        {skills.length === 0 && !editing && (
          <span className="text-sm text-[var(--settings-text-muted)]">
            {t("skills.empty")}
          </span>
        )}
      </div>

      {editing && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("skills.placeholder")}
            aria-label={t("skills.inputAria")}
            className="min-w-0 flex-1 rounded-[12px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-bg)] px-3 py-2 text-sm
                       outline-none transition-all
                       focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20"
          />
          <motion.button
            type="button"
            onClick={addSkill}
            disabled={!draft.trim()}
            whileTap={{ scale: 0.92 }}
            transition={SPRING}
            aria-label={t("skills.addAria")}
            className="inline-flex size-9 shrink-0 items-center justify-center
                       rounded-[12px] bg-[#00b533] text-white
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,181,51,0.28)]
                       transition-colors hover:bg-[#00992b]
                       disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-4" />
          </motion.button>
        </motion.div>
      )}
      {saveError && (
        <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-500">
          <AlertCircle className="size-3.5 shrink-0" />
          {saveError}
        </p>
      )}
    </Card>
  );
}

function ContactSection({ profile }: { profile: StudentProfileResponse | null }) {
  const { t } = useLazyTranslation("studentProfile");
  const authUser = useAuthStore((s) => s.user);

  const contacts: { label: string; value: string; icon: LucideIcon }[] = [
    {
      label: t("contacts.labels.email"),
      value: profile?.backup_email || profile?.email || "—",
      icon: Mail,
    },
    {
      label: t("contacts.labels.phone"),
      value: profile?.phone || authUser?.phone || "—",
      icon: Phone,
    },
    {
      label: t("contacts.labels.location"),
      value: profile?.city || profile?.location || "—",
      icon: MapPin,
    },
    ...(profile?.telegram
      ? [
          {
            label: "Telegram",
            value: profile.telegram.startsWith("@")
              ? profile.telegram
              : `@${profile.telegram}`,
            icon: Send,
          },
        ]
      : []),
    {
      label: t("contacts.labels.joined"),
      value: profile?.joined_date || "—",
      icon: Calendar,
    },
  ];

  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold tracking-[-0.01em]">
        {t("contacts.title")}
      </h3>
      <ul className="space-y-2">
        {contacts.map(({ label, value, icon: Icon }) => (
          <li
            key={label}
            className="flex items-center gap-3 rounded-[14px] p-2
                       transition-colors hover:bg-[var(--settings-bg)]"
          >
            <span
              className="shrink-0 rounded-[12px] border border-[var(--settings-border)]
                             bg-[var(--settings-bg)] p-2.5 text-[var(--settings-text-muted)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.12em]
                            text-[var(--settings-text-muted)]"
              >
                {label}
              </p>
              <p className="text-sm font-semibold [overflow-wrap:anywhere] tracking-[-0.01em]">
                {value}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function LogoutSection() {
  const { t } = useLazyTranslation("studentProfile");
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authApi.logout();
    } finally {
      setLoggingOut(false);
      navigate("/auth", { replace: true });
    }
  };

  return (
    <motion.div variants={rise} className="md:col-span-2 lg:col-span-1">
      <motion.button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING}
        className="flex w-full items-center justify-center gap-2.5 rounded-[20px]
                   border-2 border-red-500/60 bg-[var(--settings-card)] px-5 py-4
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                   text-sm font-bold text-red-500 transition-colors
                   hover:border-red-500 hover:bg-red-500/10
                   disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loggingOut ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <LogOut className="size-4" />
        )}
        <span>{loggingOut ? t("logout.loading") : t("logout.button")}</span>
      </motion.button>
    </motion.div>
  );
}

const ProfileSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Skeleton height={360} borderRadius={28} />
        <Skeleton height={240} borderRadius={28} />
      </div>
      <Skeleton height={320} borderRadius={28} />
    </div>
  </SkeletonTheme>
);

export default function ProfilePage() {
  const { t } = useLazyTranslation("studentProfile");
  const authUser = useAuthStore((s) => s.user);
  const { data: profile = null, isLoading } = useStudentProfileQuery();

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen w-full bg-[var(--settings-bg)] p-4
                      text-[var(--settings-text)] transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex items-center gap-3 border-b border-white/20 pb-4">
            <span
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
            >
              <User2 className="size-5" />
            </span>
            <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
              {t("page.title")}
            </h1>
          </div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" exit={{ opacity: 0 }}>
                <ProfileSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3"
              >
                <div className="min-w-0 space-y-6 lg:col-span-2">
                  <HeroCard profile={profile} />
                  <CertificatesSection
                    studentName={profile?.name || authUser?.full_name || ""}
                  />
                </div>
                <div className="grid min-w-0 grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-1">
                  <SkillsSection initialSkills={profile?.skills ?? []} />
                  <ContactSection profile={profile} />
                  <LogoutSection />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
