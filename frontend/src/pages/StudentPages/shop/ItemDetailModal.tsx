// i18nItemDetailModal.tsx
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, MapPin, Phone, Loader2, AlertCircle } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: number;
    title: string;
    price: number;
    category: string;
    image: string;
    available_sizes?: string[];
  } | null;
  userBalance?: number;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onConfirm?: (payload: {
    productId: number;
    size: string;
    branch: string;
    phone: string;
    comment: string;
  }) => void;
}

const SIZES = ["XS", "S", "M", "L", "XL"];

const BRANCH_KEYS = ["sergeli", "chilonzor", "yunusobod"] as const;
type BranchKey = (typeof BRANCH_KEYS)[number];

export default function ItemDetailModal({
  isOpen,
  onClose,
  product,
  userBalance = 0,
  isSubmitting = false,
  errorMessage = null,
  onConfirm,
}: ItemDetailModalProps) {
  const { t } = useLazyTranslation("studentItemDetailModal");
  const fullName = useAuthStore((s) => s.user?.full_name) ?? "";
  const authPhone = useAuthStore((s) => s.user?.phone) ?? "";

  const [selectedSize, setSelectedSize] = useState("M");
  const [branch, setBranch] = useState<BranchKey>("sergeli");
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [comment, setComment] = useState("");

  const phone = phoneDraft ?? authPhone;
  const remainingBalance = product ? userBalance - product.price : userBalance;
  const sizes =
    product?.available_sizes && product.available_sizes.length > 0
      ? product.available_sizes
      : SIZES;

  // Размеры только для одежды
  const showSizes = product?.category === "Kiyimlar";

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!product) return null;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-lg bg-[var(--settings-card)] rounded-[24px] border border-[var(--settings-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-start justify-between p-6 pb-4 border-b border-[var(--settings-border)]">
              <div>
                <h2 className="text-xl font-bold text-[var(--settings-text)]">
                  {t("title")}
                </h2>
                <p className="text-xs text-[var(--settings-text-muted)] mt-1">
                  {t("subtitle")}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label={t("close")}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-[var(--settings-text-muted)]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-5">
              <div className="flex gap-4 p-3 rounded-2xl bg-[var(--settings-bg)] border border-[var(--settings-border)]">
                <div className="size-20 shrink-0 rounded-xl bg-white dark:bg-black/20 p-2 flex items-center justify-center">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sm text-[var(--settings-text)] line-clamp-2">
                      {product.title}
                    </h3>
                    <div className="flex items-center gap-1 font-bold text-sm text-[#00b533] shrink-0 ml-2">
                      {product.price}{" "}
                      <span className="text-yellow-500">🪙</span>
                    </div>
                  </div>

                  {showSizes && (
                    <>
                      <p className="text-xs text-[var(--settings-text-muted)] mt-1">
                        {t("product.chooseSize")}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {sizes.map((size) => (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors border ${
                              selectedSize === size
                                ? "bg-[#00b533] text-white border-[#00b533]"
                                : "bg-transparent text-[var(--settings-text-muted)] border-[var(--settings-border)] hover:border-[#00b533]/50"
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                  {t("studentInfo.label")}
                </label>
                <div className="w-full px-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)]">
                  {fullName || "—"}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                    {t("branch.label")}
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--settings-text-muted)]" />
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value as BranchKey)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)] appearance-none focus:border-[#00b533] outline-none cursor-pointer"
                    >
                      {BRANCH_KEYS.map((key) => (
                        <option key={key} value={key}>
                          {t(`branch.options.${key}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                    {t("phone.label")}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--settings-text-muted)]" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhoneDraft(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)] focus:border-[#00b533] outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                  {t("comment.label")}
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t("comment.placeholder")}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)] focus:border-[#00b533] outline-none resize-none"
                />
              </div>

              <div className="bg-[var(--settings-bg)] rounded-2xl p-4 border border-[var(--settings-border)] space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--settings-text-muted)]">
                    {t("balance.your")}
                  </span>
                  <span className="font-bold text-[var(--settings-text)] flex items-center gap-1">
                    {userBalance.toLocaleString()}{" "}
                    <span className="text-yellow-500 text-xs">🪙</span>
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--settings-text-muted)]">
                    {t("balance.deducted")}
                  </span>
                  <span className="font-bold text-red-500 flex items-center gap-1">
                    -{product.price.toLocaleString()}{" "}
                    <span className="text-yellow-500 text-xs">🪙</span>
                  </span>
                </div>
                <div className="pt-2 border-t border-[var(--settings-border)] flex justify-between text-sm">
                  <span className="font-semibold text-[var(--settings-text)]">
                    {t("balance.remaining")}
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      remainingBalance < 0 ? "text-red-500" : "text-[#00b533]"
                    }`}
                  >
                    {remainingBalance.toLocaleString()}{" "}
                    <span className="text-yellow-500 text-xs">🪙</span>
                  </span>
                </div>
              </div>
              {errorMessage && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500"
                >
                  <AlertCircle className="size-4 shrink-0" />
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="p-4 sm:p-6 bg-[var(--settings-card)] border-t border-[var(--settings-border)] flex items-center gap-3">
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="flex-1 py-3.5 rounded-xl font-bold !bg-red-600 !text-white hover:!bg-red-700 transition-colors"
              >
                {t("actions.cancel")}
              </Button>

              <Button
                variant="primary"
                disabled={remainingBalance < 0 || isSubmitting}
                onClick={() => {
                  onConfirm?.({
                    productId: product.id,
                    size: showSizes ? selectedSize : "M",
                    branch: t(`branch.options.${branch}`),
                    phone: phone.trim(),
                    comment: comment.trim(),
                  });
                }}
                className={`flex-1 py-3.5 rounded-xl font-bold gap-2 ${
                  remainingBalance < 0 || isSubmitting ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isSubmitting ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-5" />
                )}
                {t("actions.confirm")}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : null;
}
