import { useState, useEffect } from "react";
import { createPortal } from "react-dom"; // <-- PORTAL QO'SHILDI
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, MapPin, Phone } from "lucide-react";
import { Button } from "../../../shared/ui/Button/Button";

interface ItemDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: number;
    title: string;
    price: number;
    category: string;
    image: string;
  } | null;
}

const SIZES = ["XS", "S", "M", "L", "XL"];

export default function ItemDetailModal({
  isOpen,
  onClose,
  product,
}: ItemDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState("M");
  const [branch, setBranch] = useState("PDP Academy — Sergeli filiali");
  const [phone, setPhone] = useState("+998 90 123 45 67");
  const [comment, setComment] = useState("");

  const userBalance = 1450;
  const remainingBalance = product ? userBalance - product.price : userBalance;

  // SKROLLNI BLOKLASH VA PORTAL UCHUN
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"; // Orqa fon skrollini to'xtatish
      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, [isOpen]);

  if (!product) return null;

  // MODALNI BODY GA CHIQARISH (PORTAL)
  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-0">
          {/* Orqa fon */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Modal Oyna */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-lg bg-[var(--settings-card)] rounded-[24px] border border-[var(--settings-border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Sarlavha */}
            <div className="flex items-start justify-between p-6 pb-4 border-b border-[var(--settings-border)]">
              <div>
                <h2 className="text-xl font-bold text-[var(--settings-text)]">
                  Buyurtmani rasmiylashtirish
                </h2>
                <p className="text-xs text-[var(--settings-text-muted)] mt-1">
                  Sovg'ani olish uchun ma'lumotlarni tasdiqlang
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-[var(--settings-text-muted)]"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Skroll bo'ladigan qism (faqat modal ichidagi kontent) */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-5">
              {/* Mahsulot ma'lumotlari */}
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
                  <p className="text-xs text-[var(--settings-text-muted)] mt-1">
                    O'lchamni tanlang
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {SIZES.map((size) => (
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
                </div>
              </div>

              {/* Talaba ma'lumotlari */}
              <div>
                <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                  Talaba ma'lumotlari
                </label>
                <div className="w-full px-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)]">
                  Azizbek Karimov • Frontend N32
                </div>
              </div>

              {/* Filial va Telefon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                    Filial
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--settings-text-muted)]" />
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)] appearance-none focus:border-[#00b533] outline-none cursor-pointer"
                    >
                      <option>PDP Academy — Sergeli filiali</option>
                      <option>PDP Academy — Chilonzor filiali</option>
                      <option>PDP Academy — Yunusobod filiali</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                    Telefon raqami
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[var(--settings-text-muted)]" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)] focus:border-[#00b533] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Izoh */}
              <div>
                <label className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5 block">
                  Izoh (ixtiyoriy)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Qo'shimcha izoh yozing..."
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--settings-bg)] border border-[var(--settings-border)] text-sm text-[var(--settings-text)] focus:border-[#00b533] outline-none resize-none"
                />
              </div>

              {/* Balans */}
              <div className="bg-[var(--settings-bg)] rounded-2xl p-4 border border-[var(--settings-border)] space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--settings-text-muted)]">
                    Sizning balansingiz:
                  </span>
                  <span className="font-bold text-[var(--settings-text)] flex items-center gap-1">
                    {userBalance.toLocaleString()}{" "}
                    <span className="text-yellow-500 text-xs">🪙</span>
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--settings-text-muted)]">
                    Yechiladigan tangalar:
                  </span>
                  <span className="font-bold text-red-500 flex items-center gap-1">
                    -{product.price.toLocaleString()}{" "}
                    <span className="text-yellow-500 text-xs">🪙</span>
                  </span>
                </div>
                <div className="pt-2 border-t border-[var(--settings-border)] flex justify-between text-sm">
                  <span className="font-semibold text-[var(--settings-text)]">
                    Qoladigan balans:
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 ${remainingBalance < 0 ? "text-red-500" : "text-[#00b533]"}`}
                  >
                    {remainingBalance.toLocaleString()}{" "}
                    <span className="text-yellow-500 text-xs">🪙</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Pastki tugmalar */}
            <div className="p-4 sm:p-6 bg-[var(--settings-card)] border-t border-[var(--settings-border)] flex items-center gap-3">
              <Button
                type="button"
                onClick={onClose}
                // variant="secondary" ni olib tashladik va bg-red-600 ni !bg bilan kuchaytirdik
                className="flex-1 py-3.5 rounded-xl font-bold !bg-red-600 !text-white hover:!bg-red-700 transition-colors"
              >
                Bekor qilish
              </Button>

              <Button
                variant="primary"
                disabled={remainingBalance < 0}
                onClick={() => {
                  alert("Buyurtma muvaffaqiyatli rasmiylashtirildi!");
                  onClose();
                }}
                className={`flex-1 py-3.5 rounded-xl font-bold gap-2 ${remainingBalance < 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <CheckCircle2 className="size-5" />
                Buyurtmani tasdiqlash
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  // Modalni React Portal orqali butun hujjat tanasiga (body) chiqaramiz
  return typeof document !== "undefined"
    ? createPortal(modalContent, document.body)
    : null;
}
