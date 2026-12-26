import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../shared/ui/Button/Button";
import { useSubmitSupportTicketMutation } from "../../shared/api/queries/support.queries";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SupportModal({ isOpen, onClose }: SupportModalProps) {
  const { t } = useTranslation("supportModal");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");

  const supportMutation = useSubmitSupportTicketMutation();
  const submitting = supportMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) {
      alert(t("errorNoTopic"));
      return;
    }

    try {
      await supportMutation.mutateAsync({ topic, message });
      setTopic("");
      setMessage("");
      onClose();
    } catch {
      alert("Xatolik yuz berdi. Qaytadan urinib ko'ring.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md"
          />

          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="pointer-events-auto w-full max-w-lg overflow-hidden rounded-[28px]
                         bg-[#111111] border border-white/10
                         ring-1 ring-inset ring-white/10
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_60px_rgba(0,0,0,0.45)]
                         flex flex-col
                         before:pointer-events-none before:absolute before:inset-0
                         before:rounded-[inherit]
                         before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                         after:pointer-events-none after:absolute after:inset-x-6 after:top-0
                         after:h-px after:bg-gradient-to-r after:from-transparent
                         after:via-white/25 after:to-transparent
                         relative"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
                <h3 className="text-lg font-bold text-white tracking-[-0.01em]">
                  {t("title")}
                </h3>
                <motion.button
                  onClick={onClose}
                  type="button"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={SPRING}
                  className="rounded-full p-1.5 text-gray-400 hover:bg-white/10 hover:text-white
                             transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                >
                  <X className="size-5" />
                </motion.button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-5 px-6 py-5"
              >
                <div className="flex flex-col gap-2.5">
                  <label className="text-sm font-medium text-gray-300">
                    {t("topicLabel")}
                  </label>
                  <div className="relative">
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full appearance-none rounded-[14px]
                                 border border-white/10
                                 ring-1 ring-inset ring-white/[0.06]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_2px_rgba(0,0,0,0.10)]
                                 bg-white/5 px-4 py-3 text-sm text-white
                                 focus:border-gray-400 focus:outline-none
                                 transition-colors cursor-pointer"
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
                      className="w-full resize-none rounded-[14px]
                                 border border-white/10
                                 ring-1 ring-inset ring-white/[0.06]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_2px_rgba(0,0,0,0.10)]
                                 bg-white/5 px-4 py-3 pb-8 text-sm text-white
                                 placeholder-gray-500
                                 focus:border-gray-400 focus:outline-none
                                 transition-colors"
                      required
                    />
                    <span className="absolute bottom-3 right-4 text-xs font-medium text-gray-500 tabular-nums">
                      {message.length}/1000
                    </span>
                  </div>
                </div>

                <div className="mt-1 flex items-center justify-end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={submitting}
                    className="group gap-2 px-6 py-3 rounded-[16px]
                               shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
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
