import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Ghost, Home, Frown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "../../shared/ui/Button/Button";
import { SupportModal } from "../../components/support/SupportModal";


export default function NotFound() {
  const navigate = useNavigate();
  const { t } = useTranslation("notfound");
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300 overflow-hidden relative">
      {/* Orqa fondagi yorug'lik (Glow) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#00b533]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full text-center">
        {/* 404 Raqami */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <h1 className="text-[120px] sm:text-[180px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-[#00b533] to-[#00992b] select-none">
            404
          </h1>

          {/* Suzuvchi Ghost ikonkasi */}
          <motion.div
            animate={{ y: [0, -15, 0], rotate: [-5, 5, -5] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          >
            <Ghost className="size-24 sm:size-32 text-white/80 drop-shadow-2xl opacity-40 mix-blend-overlay" />
          </motion.div>
        </motion.div>

        {/* Matnlar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-3 mt-4"
        >
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {t("title")}
          </h2>
        </motion.div>

        {/* Tugmalar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8"
        >
          <Button
            onClick={() => navigate(-1)}
            variant="secondary"
            className="w-full sm:w-auto px-6 py-3 rounded-xl gap-2"
          >
            <ArrowLeft className="size-4" />
            {t("backPrevious")}
          </Button>

          <Button
            onClick={() => navigate("/dashboard")}
            variant="primary"
            className="w-full sm:w-auto px-6 py-3 rounded-xl gap-2 shadow-[0_10px_24px_-12px_rgba(0,181,51,0.7)]"
          >
            <Home className="size-4" />
            {t("backHome")}
          </Button>
        </motion.div>

        {/* Qo'shimcha hazil/maslahat — endi bosiladigan */}
        <motion.button
          type="button"
          onClick={() => setIsSupportOpen(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="text-xs text-[var(--settings-text-muted)] mt-12 flex items-center justify-center gap-1.5 opacity-60 hover:opacity-100 hover:text-[#00b533] transition-all duration-200 mx-auto cursor-pointer bg-transparent border-none"
        >
          <Frown className="size-3.5" />
          {t("contactSupport")}
        </motion.button>
      </div>

      {/* SupportModal */}
      <SupportModal
        isOpen={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
      />
    </div>
  );
}
