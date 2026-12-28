import { CheckCircle2, Award, CircleDollarSign, Trophy } from "lucide-react";

interface StatItem {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
  iconBg: string;
  iconBorder: string;
}

const STATS: StatItem[] = [
  {
    label: "Davomat",
    value: "98%",
    icon: <CheckCircle2 className="h-5 w-5" />,
    accent: "text-[#4ade80]",
    iconBg: "bg-[#0e2a1c]",
    iconBorder: "border-[#1f4d35]",
  },
  {
    label: "O'rtacha baho",
    value: "96%",
    icon: <Award className="h-5 w-5" />,
    accent: "text-[#818cf8]",
    iconBg: "bg-[#15193a]",
    iconBorder: "border-[#2a3170]",
  },
  {
    label: "PDP tangalari",
    value: "3,120",
    icon: <CircleDollarSign className="h-5 w-5" />,
    accent: "text-[#fbbf24]",
    iconBg: "bg-[#2a1f0c]",
    iconBorder: "border-[#5a3f12]",
  },
  {
    label: "Guruhdagi o'rni",
    value: "#1",
    icon: <Trophy className="h-5 w-5" />,
    accent: "text-[#4ade80]",
    iconBg: "bg-[#0e2a1c]",
    iconBorder: "border-[#1f4d35]",
  },
];

export default function ParentsStatsGrid() {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {STATS.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-4 rounded-2xl border border-white/[0.06]
                     bg-[#111a24] px-4 py-4 sm:px-5 sm:py-5
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
        >
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl
                        border ${item.iconBorder} ${item.iconBg} ${item.accent}`}
          >
            {item.icon}
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-400">
              {item.label}
            </p>
            <p
              className={`mt-0.5 text-2xl font-bold tracking-tight ${item.accent}`}
            >
              {item.value}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}
