import { useState, useEffect, type PointerEvent, type MouseEvent } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useMotionValue,
  useSpring,
} from "framer-motion";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Ticket,
  Sparkles,
  ArrowRight,
  QrCode,
  Eye,
  CheckCircle2,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const MOCK_EVENTS = [
  {
    id: "№379955",
    title: "Frontend Dasturlashda Yangi Trendlar",
    type: "Master-klass",
    date: "28-oktyabr, 2026",
    time: "15:00 - 17:00",
    location: "PDP Academy, Chilonzor filiali",
    speaker: "Sardor Mirzayev",
    image:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop",
    registeredCount: 124,
  },
  {
    id: "№112233",
    title: "AI va Machine Learning asoslari",
    type: "Konferensiya",
    date: "05-noyabr, 2026",
    time: "10:00 - 13:00",
    location: "Online (Zoom)",
    speaker: "Madina Tursunova",
    image:
      "https://images.unsplash.com/photo-1591115765373-5207764f72e7?q=80&w=600&auto=format&fit=crop",
    registeredCount: 350,
  },
  {
    id: "№998877",
    title: "Karyera va IT sohasida o'sish",
    type: "Networking",
    date: "12-noyabr, 2026",
    time: "18:00 - 20:00",
    location: "PDP Academy, Yunusobod filiali",
    speaker: "Javohir Aliyev",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=600&auto=format&fit=crop",
    registeredCount: 89,
  },
];

type EventItem = (typeof MOCK_EVENTS)[number];

const EventTicket = ({ event, index }: { event: EventItem; index: number }) => {
  const [isRegistered, setIsRegistered] = useState(false);
  const rotateX = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 260, damping: 24 });
  const [day, rest] = event.date.split("-");
  const month = rest.split(",")[0];

  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (
      e.pointerType !== "mouse" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const r = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 4);
    rotateX.set(-((e.clientY - r.top) / r.height - 0.5) * 5);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const register = (e: MouseEvent) => {
    setIsRegistered(true);
    confetti({
      particleCount: 70,
      spread: 70,
      origin: {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      },
      colors: ["#fbbf24", "#00b533", "#000000"],
      disableForReducedMotion: true,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 200, damping: 24 }}
      onPointerMove={tilt}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1200 }}
      className="group relative flex w-full flex-col overflow-hidden rounded-[28px]
                 bg-[#fbbf24] text-black
                 ring-1 ring-inset ring-black/10
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_40px_-12px_rgba(0,0,0,0.28)]
                 md:h-72 md:flex-row"
    >
      {/* Rasm */}
      <div className="relative h-48 w-full shrink-0 overflow-hidden md:h-full md:w-2/5">
        <img
          src={event.image}
          alt={event.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700
                     group-hover:rotate-2 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <span
          className="absolute left-4 top-4 flex items-center gap-1.5
                         rounded-full bg-black/80 px-3 py-1.5
                         text-xs font-semibold uppercase tracking-[0.12em] text-white
                         backdrop-blur-xl
                         ring-1 ring-inset ring-white/20
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(0,0,0,0.2)]"
        >
          <Sparkles className="size-3.5 text-[#fbbf24]" /> {event.type}
        </span>
        <span className="absolute bottom-4 left-4 flex items-center gap-1.5 text-sm font-bold text-white">
          <Eye className="size-4" />
          <NumberFlow
            value={event.registeredCount + (isRegistered ? 1 : 0)}
          />{" "}
          kishi
        </span>
      </div>

      {/* Ma'lumotlar */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <h3 className="line-clamp-2 text-xl font-bold leading-[1.15] tracking-[-0.02em] sm:text-2xl">
          {event.title}
        </h3>
        <ul className="space-y-1.5 text-sm font-semibold text-black/70">
          {[
            [Calendar, event.date],
            [Clock, event.time],
            [MapPin, event.location],
            [User, `Spiker: ${event.speaker}`],
          ].map(([Icon, text]) => {
            const I = Icon as typeof Calendar;
            return (
              <li key={text as string} className="flex items-center gap-2">
                <I className="size-4 shrink-0" />
                <span className="truncate tracking-tight">
                  {text as string}
                </span>
              </li>
            );
          })}
        </ul>

        <AnimatePresence mode="wait" initial={false}>
          {!isRegistered ? (
            <motion.div
              key="btn"
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING}
            >
              <Button
                onClick={register}
                className="flex w-full items-center justify-center gap-2
                           rounded-[16px] border-none bg-black px-5 py-2.5
                           font-bold text-white
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(0,0,0,0.25)]
                           hover:bg-black/85"
              >
                Ro'yxatdan o'tish
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="done"
              role="status"
              initial={{ opacity: 0, scale: 1.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 16 }}
              className="flex items-center justify-center gap-1.5 rounded-[16px]
                         border-2 border-[#00b533] bg-white/70 px-4 py-2
                         text-sm font-bold text-[#00b533]
                         ring-1 ring-inset ring-[#00b533]/20
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_2px_8px_rgba(0,181,51,0.18)]"
            >
              <CheckCircle2 className="size-5" /> Tasdiqlandi
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Biletning yirtiladigan qismi */}
      <div
        className="relative flex w-full shrink-0 items-center justify-between
                      border-t-2 border-dashed border-black/25 px-6 py-4
                      md:w-24 md:flex-col md:justify-center md:gap-5
                      md:border-l-2 md:border-t-0 md:px-0"
      >
        <span className="absolute -left-4 -top-4 size-8 rounded-full bg-[var(--settings-bg)]" />
        <span className="absolute -right-4 -top-4 size-8 rounded-full bg-[var(--settings-bg)] md:-bottom-4 md:-left-4 md:right-auto md:top-auto" />
        <motion.div whileHover={{ rotate: 20, scale: 1.2 }} transition={SPRING}>
          <Ticket className="size-6 text-black/60" />
        </motion.div>
        <div className="text-center leading-none">
          <p className="text-4xl font-bold tabular-nums tracking-[-0.02em]">
            {day}
          </p>
          <p className="mt-1 text-xs font-bold text-black/60">{month}</p>
        </div>
        <span
          className="rounded-full bg-black px-3 py-1 text-xs font-bold text-[#fbbf24]
                         ring-1 ring-inset ring-white/10
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
        >
          BEPUL
        </span>
      </div>

      <div
        className="pointer-events-none absolute inset-0 -translate-x-full
                      bg-gradient-to-r from-transparent via-white/25 to-transparent
                      transition-transform duration-1000 group-hover:translate-x-full"
      />
    </motion.article>
  );
};

const EventsSkeleton = () => (
  <div className="space-y-6">
    {[1, 2, 3].map((i) => (
      <Skeleton
        key={i}
        height={288}
        borderRadius={28}
        baseColor="var(--settings-border)"
        highlightColor="var(--settings-card)"
      />
    ))}
  </div>
);

export default function EventsPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-dvh bg-[var(--settings-bg)] p-4 text-[var(--settings-text)]
                      transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto max-w-5xl">
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
          >
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                Tadbirlar
              </h1>
              <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
                O'zingizga yoqqan tadbirni tanlang va ro'yxatdan o'ting.
              </p>
            </div>
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="flex items-center gap-2 rounded-[14px]
                         border border-[#00b533]/20 bg-[#00b533]/10 px-4 py-2
                         text-sm font-bold text-[#00b533]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
            >
              <QrCode className="size-4" /> Barchasi bepul
            </motion.div>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" exit={{ opacity: 0 }}>
                <EventsSkeleton />
              </motion.div>
            ) : (
              <motion.div key="content" className="flex flex-col gap-6">
                {MOCK_EVENTS.map((event, index) => (
                  <EventTicket key={event.id} event={event} index={index} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
