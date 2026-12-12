import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../shared/ui/Button/Button";

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const { t } = useTranslation("supportModal");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) {
      alert(t("errorNoTopic"));
      return;
    }

    console.log({ topic, message });

    setTopic("");
    setMessage("");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Orqa fon (Overlay) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Oyna */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="pointer-events-auto w-full max-w-lg overflow-hidden rounded-2xl bg-[#111111] border border-white/10 shadow-2xl flex flex-col"
            >
              {/* Sarlavha (Header) */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
                <h3 className="text-lg font-bold text-white tracking-wide">
                  {t("title")}
                </h3>
                <button
                  onClick={onClose}
                  type="button"
                  className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Asosiy qism (Form) */}
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-5 px-6 py-5"
              >
                {/* 1. Mavzu tanlash */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-sm font-medium text-gray-300">
                    {t("topicLabel")}
                  </label>
                  <div className="relative">
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white focus:border-gray-400 focus:outline-none transition-colors cursor-pointer"
                      required
                    >
                      <option
                        value=""
                        disabled
                        className="bg-[#111] text-gray-400"
                      >
                        {t("topicPlaceholder")}
                      </option>
                      <option value="suggestion" className="bg-[#111]">
                        {t("topicOptions.suggestion")}
                      </option>
                      <option value="bug" className="bg-[#111]">
                        {t("topicOptions.bug")}
                      </option>
                      <option value="other" className="bg-[#111]">
                        {t("topicOptions.other")}
                      </option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
                      <svg
                        className="size-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* 2. Xabar matni */}
                <div className="flex flex-col gap-2.5">
                  <label className="text-sm font-medium text-gray-300">
                    {t("messageLabel")}
                  </label>
                  <div className="relative">
                    <textarea
                      value={message}
                      onChange={(e) =>
                        setMessage(e.target.value.slice(0, 1000))
                      }
                      placeholder={t("messagePlaceholder")}
                      rows={5}
                      className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 pb-8 text-sm text-white placeholder-gray-500 focus:border-gray-400 focus:outline-none transition-colors"
                      required
                    />
                    <span className="absolute bottom-3 right-4 text-xs font-medium text-gray-500">
                      {message.length}/1000
                    </span>
                  </div>
                </div>

                {/* 5. Yuborish tugmasi */}
                <div className="mt-1 flex items-center justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    className="group gap-2 px-6 py-3 rounded-xl"
                  >
                    <Send className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    {t("submit")}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
