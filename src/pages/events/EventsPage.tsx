import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Ticket,
  Sparkles,
  ArrowRight,
  QrCode,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button"; // Yo'lni o'zingiznikiga moslang

// Namuna ma'lumotlar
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
  },
];

// ─── Skeleton komponenti ───
const EventsSkeleton = () => (
  <div className="space-y-6">
    {[1, 2].map((i) => (
      <div
        key={i}
        className="flex flex-col md:flex-row w-full h-auto md:h-64 rounded-[32px] overflow-hidden bg-[var(--settings-card)] border border-[var(--settings-border)]"
      >
        <Skeleton
          height="100%"
          width="40%"
          className="min-h-[200px]"
          baseColor="var(--settings-border)"
          highlightColor="var(--settings-card)"
        />
        <div className="flex-1 p-6 md:p-8 flex flex-col justify-center gap-4">
          <Skeleton
            height={32}
            width="70%"
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
          <Skeleton
            height={20}
            width="50%"
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
          <Skeleton
            height={20}
            width="40%"
            baseColor="var(--settings-border)"
            highlightColor="var(--settings-card)"
          />
        </div>
      </div>
    ))}
  </div>
);

// ─── Tadbir Bileti Komponenti ───
const EventTicket = ({ event, index }: { event: any; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      whileHover={{ y: -5, scale: 1.01 }}
      className="group relative flex flex-col md:flex-row w-full md:h-72 bg-[#fbbf24] rounded-[32px] shadow-xl overflow-hidden text-black"
    >
      {/* Chap tomon: Rasm */}
      <div className="relative w-full md:w-2/5 h-48 md:h-full shrink-0 overflow-hidden">
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Rasm ustidagi gradient (matn o'qilishi uchun) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#fbbf24]/20" />

        {/* Badge (Tadbir turi) */}
        <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-[#fbbf24]" /> {event.type}
        </div>
      </div>

      {/* O'rta qism: Ma'lumotlar */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between min-w-0">
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold leading-tight mb-2 line-clamp-2">
            {event.title}
          </h3>

          <div className="space-y-2 mt-4 text-sm font-semibold text-black/70">
            <div className="flex items-center gap-2">
              <Calendar className="size-4" /> {event.date}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="size-4" /> {event.time}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-4" /> {event.location}
            </div>
            <div className="flex items-center gap-2">
              <User className="size-4" /> Spiker: {event.speaker}
            </div>
          </div>
        </div>

        {/* Mobil uchun tugma */}
        <div className="mt-4 md:hidden">
          <Button className="w-full bg-black text-white hover:bg-black/80 border-none rounded-xl py-2.5 flex items-center justify-center gap-2">
            Batafsil <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* O'ng qism (Stub): Biletning yirtiladigan qismi */}
      {/* Perforatsiya chizig'i (faqat desktopda vertikal, mobilda gorizontal) */}
      <div className="absolute md:static left-6 right-6 md:left-auto md:right-auto top-auto bottom-[72px] md:top-4 md:bottom-4 md:w-0 border-t-2 md:border-t-0 md:border-l-2 border-dashed border-black/20" />

      {/* Yumaloq kesiklar (Teshikchalar) */}
      <div className="hidden md:block absolute -top-4 right-[88px] size-8 bg-[var(--settings-bg)] rounded-full shadow-inner" />
      <div className="hidden md:block absolute -bottom-4 right-[88px] size-8 bg-[var(--settings-bg)] rounded-full shadow-inner" />

      {/* Stub kontenti (Bilet raqami va BEPUL) */}
      <div className="w-full md:w-24 shrink-0 flex md:flex-col items-center justify-center gap-2 p-4 md:p-0 bg-black/5 md:bg-transparent relative">
        <div className="md:-rotate-90 whitespace-nowrap flex items-center gap-2 font-bold tracking-widest text-sm text-black/60">
          <Ticket className="size-4" />
          <span className="md:mt-12">TADBIR</span>
        </div>

        <div className="md:absolute md:bottom-6 md:left-1/2 md:-translate-x-1/2 flex flex-col items-center">
          <span className="text-[10px] font-bold text-black/40 uppercase">
            Kirish
          </span>
          <span className="text-sm font-extrabold text-black">BEPUL</span>
        </div>
      </div>

      {/* Hover bo'lganda chiqadigan yorug'lik effekti */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
    </motion.div>
  );
};

export default function EventsPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        {/* Sarlavha */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Tadbirlar
            </h1>
            <p className="text-sm text-[var(--settings-text-muted)] mt-1">
              O'zingizga yoqqan tadbirni tanlang va ro'yxatdan o'ting.
            </p>
          </div>
        </div>

        {/* Kontent */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <EventsSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col gap-6"
            >
              {MOCK_EVENTS.map((event, index) => (
                <EventTicket key={event.id} event={event} index={index} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
