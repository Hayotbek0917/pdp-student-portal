import { Component, type ErrorInfo, type ReactNode } from "react";
import { motion, MotionConfig, type Variants } from "framer-motion";
import { TriangleAlert, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 220, damping: 22 },
  },
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <MotionConfig reducedMotion="user">
          <div
            role="alert"
            className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--background)] p-6 text-center text-[var(--foreground)]"
          >
            {/* Orqa fon yorug'liklari */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute -left-24 top-1/4 size-80 rounded-full bg-[#00b533]/15 blur-[100px]"
              animate={{ x: [0, 60, 0], y: [0, 30, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              aria-hidden
              className="pointer-events-none absolute -right-24 bottom-1/4 size-80 rounded-full bg-[#00b533]/10 blur-[100px]"
              animate={{ x: [0, -60, 0], y: [0, -30, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            />

            <motion.div
              variants={stagger}
              initial="hidden"
              animate="show"
              className="relative z-10 flex w-full max-w-md flex-col items-center gap-4"
            >
              {/* Ikonka */}
              <motion.div variants={rise} className="relative mb-2 size-24">
                {[0, 1].map((i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="absolute inset-0 rounded-full border border-[#00b533]/50"
                    animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
                    transition={{
                      duration: 2.4,
                      repeat: Infinity,
                      delay: i * 1.2,
                      ease: "easeOut",
                    }}
                  />
                ))}
                <motion.div
                  animate={{ rotate: [-6, 6, -6] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative flex size-full items-center justify-center rounded-full border border-[#00b533]/30 bg-[#00b533]/10 text-[#00b533] shadow-[0_0_40px_rgba(0,181,51,0.25)]"
                >
                  <TriangleAlert className="size-10" />
                </motion.div>
              </motion.div>

              <motion.h1
                variants={rise}
                className="text-2xl font-extrabold tracking-tight sm:text-3xl"
              >
                Kutilmagan xatolik yuz berdi
              </motion.h1>

              <motion.p
                variants={rise}
                className="text-sm leading-relaxed text-[var(--muted-foreground)]"
              >
                Sahifani qayta yuklab ko&apos;ring. Muammo davom etsa,
                qo&apos;llab-quvvatlash bo&apos;limiga murojaat qiling.
              </motion.p>

              <Link to="/dashboard">
                <motion.button
                  variants={rise}
                  type="button"
                  whileHover={{ y: -3, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative mt-2 flex cursor-pointer items-center gap-2 overflow-hidden rounded-xl bg-[#00b533] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#00b533]/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00b533]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[320%]"
                  />
                  <RotateCcw className="relative size-4 transition-transform duration-500 group-hover:-rotate-180" />
                  <span className="relative">Ortga Qaytish</span>
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </MotionConfig>
      );
    }

    return this.props.children;
  }
}
