import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  Building2,
  Briefcase,
  Calendar,
  DollarSign,
  ExternalLink,
  ChevronRight,
  Loader2,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button"; // Yo'lni o'zingiznikiga moslang

// HH.ru dan keladigan ma'lumotlar turi
interface Vacancy {
  id: string;
  name: string;
  employer: { name: string; logo_urls?: { original: string } };
  area: { name: string };
  salary: { from: number | null; to: number | null; currency: string } | null;
  snippet: { requirement: string; responsibility: string };
  published_at: string;
  alternate_url: string;
}

export default function VacancyPage() {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("Frontend");
  const [error, setError] = useState<string | null>(null);

  // API dan ma'lumot olish funksiyasi
  const fetchVacancies = async (query: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/hh-api/vacancies?text=${encodeURIComponent(query)}&area=97&per_page=1`,
      );

      if (!response.ok) {
        throw new Error(`HTTP xatosi: ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error(
          "Server JSON o'rniga HTML qaytardi. Vite serverni qayta ishga tushiring.",
        );
      }

      const data = await response.json();
      setVacancies(data.items || []);
    } catch (err) {
      setError(
        "Vakansiyalarni yuklab bo'lmadi. Iltimos, qayta urinib ko'ring.",
      );
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Sahifa ochilganda va qidiruv o'zgarganda ishlaydi
  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchVacancies(searchQuery);
    }, 500); // Qidiruv tugagandan 500ms keyin API ga so'rov yuboriladi
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  // Sana formatlash (necha kun oldin)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 3600 * 24),
    );
    if (diffDays === 0) return "Bugun";
    if (diffDays === 1) return "Kecha";
    return `${diffDays} kun oldin`;
  };

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300 w-full">
      <div className="max-w-5xl mx-auto">
        {/* Sarlavha va Qidiruv */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Vakansiyalar
            </h1>
            <p className="text-sm text-[var(--settings-text-muted)] mt-1">
              HH.ru platformasidagi eng so'nggi ish o'rinlari
            </p>
          </div>

          <div className="relative w-full sm:w-80 group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#00b533] transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Kasb yoki kalit so'z..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-[var(--settings-border)] bg-[var(--settings-card)] py-3 pl-11 pr-4 text-sm text-[var(--settings-text)] placeholder-gray-400 focus:border-[#00b533] focus:outline-none focus:ring-4 focus:ring-[#00b533]/10 transition-all shadow-sm"
            />
            {isLoading && (
              <div className="absolute inset-y-0 right-3 flex items-center">
                <Loader2 className="h-4 w-4 animate-spin text-[#00b533]" />
              </div>
            )}
          </div>
        </div>

        {/* Kontent */}
        <AnimatePresence mode="wait">
          {isLoading && vacancies.length === 0 ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-[var(--settings-card)] rounded-3xl p-6 border border-[var(--settings-border)]"
                >
                  <div className="flex items-start gap-4">
                    <Skeleton
                      circle
                      height={56}
                      width={56}
                      baseColor="var(--settings-border)"
                      highlightColor="var(--settings-card)"
                    />
                    <div className="flex-1">
                      <Skeleton
                        height={24}
                        width="50%"
                        className="mb-2"
                        baseColor="var(--settings-border)"
                        highlightColor="var(--settings-card)"
                      />
                      <Skeleton
                        height={16}
                        width="30%"
                        baseColor="var(--settings-border)"
                        highlightColor="var(--settings-card)"
                      />
                    </div>
                  </div>
                  <Skeleton
                    height={40}
                    className="mt-4"
                    baseColor="var(--settings-border)"
                    highlightColor="var(--settings-card)"
                  />
                </div>
              ))}
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-red-500 font-medium">{error}</p>
              <Button
                variant="secondary"
                onClick={() => fetchVacancies(searchQuery)}
                className="mt-4"
              >
                Qayta urinish
              </Button>
            </motion.div>
          ) : vacancies.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-[var(--settings-text-muted)] text-lg">
                Hech narsa topilmadi.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col gap-4"
            >
              {vacancies.map((vacancy, index) => (
                <motion.a
                  key={vacancy.id}
                  href={vacancy.alternate_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ y: -3, scale: 1.005 }}
                  className="group block bg-[var(--settings-card)] rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)] hover:border-[#00b533]/40 hover:shadow-lg transition-all duration-300 relative overflow-hidden"
                >
                  {/* Hoverda chiqadigan yashil nur */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#00b533]/5 rounded-full blur-2xl group-hover:bg-[#00b533]/10 transition-colors pointer-events-none" />

                  <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    {/* Chap qism: Ma'lumotlar */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      {/* Kompaniya logosi */}
                      <div className="size-14 rounded-2xl bg-[var(--settings-bg)] border border-[var(--settings-border)] flex items-center justify-center shrink-0 overflow-hidden">
                        {vacancy.employer.logo_urls?.original ? (
                          <img
                            src={vacancy.employer.logo_urls.original}
                            alt={vacancy.employer.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Building2 className="size-6 text-[var(--settings-text-muted)]" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-[var(--settings-text)] group-hover:text-[#00b533] transition-colors truncate">
                          {vacancy.name}
                        </h3>
                        <p className="text-sm font-medium text-[var(--settings-text-muted)] mt-1 flex items-center gap-1.5">
                          <Building2 className="size-3.5" />{" "}
                          {vacancy.employer.name}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs font-medium text-[var(--settings-text-muted)]">
                          <span className="flex items-center gap-1">
                            <MapPin className="size-3.5" /> {vacancy.area.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="size-3.5" />{" "}
                            {formatDate(vacancy.published_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* O'ng qism: Maosh va Tugma */}
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4 sm:gap-2 shrink-0 border-t sm:border-t-0 border-[var(--settings-border)] pt-3 sm:pt-0">
                      <div className="text-right">
                        {vacancy.salary ? (
                          <p className="text-base font-extrabold text-[var(--settings-text)]">
                            {vacancy.salary.from
                              ? `dan ${vacancy.salary.from.toLocaleString()}`
                              : ""}
                            {vacancy.salary.to
                              ? ` gacha ${vacancy.salary.to.toLocaleString()}`
                              : ""}
                            <span className="text-xs text-[var(--settings-text-muted)] ml-1">
                              {vacancy.salary.currency}
                            </span>
                          </p>
                        ) : (
                          <p className="text-sm font-bold text-[var(--settings-text-muted)]">
                            Maosh ko'rsatilmagan
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-sm font-bold text-[#00b533] group-hover:gap-2 transition-all">
                        Batafsil <ExternalLink className="size-4" />
                      </div>
                    </div>
                  </div>

                  {/* Qisqacha tavsif (Snippet) */}
                  {vacancy.snippet.requirement && (
                    <div className="mt-4 pt-4 border-t border-[var(--settings-border)] relative z-10">
                      <p
                        className="text-sm text-[var(--settings-text-muted)] line-clamp-2"
                        dangerouslySetInnerHTML={{
                          __html: vacancy.snippet.requirement,
                        }}
                      />
                    </div>
                  )}
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
