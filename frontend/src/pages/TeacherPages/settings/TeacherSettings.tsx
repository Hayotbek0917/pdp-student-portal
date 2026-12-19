import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  User,
  Shield,
  ChevronRight,
  KeyRound,
  Check,
  LogOut,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

type Tab = "profile" | "security";

const TeacherSettings = () => {
  const reduce = useReducedMotion() ?? false;
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  // Profile state
  const [fullName, setFullName] = useState("Sardorbek Alimov");
  const [role, setRole] = useState("Senior Frontend & Backend Mentor");
  const [city, setCity] = useState("Toshkent, Chilonzor");
  const [phone, setPhone] = useState("+998 90 987 65 43");
  const [email, setEmail] = useState("sardorbek.alimov@pdp.uz");
  const [saved, setSaved] = useState(false);

  // Password state
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
          {/* LEFT: Sidebar */}
          <div className="flex flex-col gap-4">
            <h1
              className="font-heading text-[20px] sm:text-[22px] font-bold tracking-[-0.02em]"
              style={{ color: "var(--foreground)" }}
            >
              Sozlamalar
            </h1>

            <nav className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`pdp-focus flex items-center justify-between gap-2 rounded-[12px]
                            px-3.5 py-2.5 text-[12px] font-semibold transition-colors
                            ${
                              activeTab === "profile"
                                ? "bg-[#22c55e] text-[#06210f]"
                                : "border"
                            }`}
                style={
                  activeTab !== "profile"
                    ? {
                        backgroundColor: "var(--pdp-card-bg)",
                        borderColor: "var(--pdp-card-border)",
                        color: "var(--pdp-stat-fg-muted)",
                      }
                    : undefined
                }
              >
                <span className="inline-flex items-center gap-2">
                  <User className="size-4" />
                  Shaxsiy ma'lumotlar
                </span>
                {activeTab === "profile" && <ChevronRight className="size-4" />}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className={`pdp-focus flex items-center justify-between gap-2 rounded-[12px]
                            px-3.5 py-2.5 text-[12px] font-semibold transition-colors
                            ${
                              activeTab === "security"
                                ? "bg-[#22c55e] text-[#06210f]"
                                : "border"
                            }`}
                style={
                  activeTab !== "security"
                    ? {
                        backgroundColor: "var(--pdp-card-bg)",
                        borderColor: "var(--pdp-card-border)",
                        color: "var(--pdp-stat-fg-muted)",
                      }
                    : undefined
                }
              >
                <span className="inline-flex items-center gap-2">
                  <Shield className="size-4" />
                  Xavfsizlik
                </span>
                {activeTab === "security" && (
                  <ChevronRight className="size-4" />
                )}
              </button>
            </nav>
          </div>

          {/* RIGHT: Content */}
          <motion.div
            key={activeTab}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="flex flex-col gap-4"
          >
            {activeTab === "profile" ? (
              <>
                {/* Profile Card */}
                <section
                  className="rounded-[16px] border p-5 sm:p-6"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(34,197,94,0.08) 0%, var(--pdp-card-bg) 45%, rgba(34,197,94,0.06) 100%)",
                    borderColor: "var(--pdp-card-border)",
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className="grid size-12 shrink-0 place-items-center rounded-full border text-[14px] font-bold"
                      style={{
                        backgroundColor: "rgba(34,197,94,0.12)",
                        borderColor: "#22c55e",
                        color: "#4ade80",
                      }}
                    >
                      SA
                    </span>
                    <div>
                      <h2
                        className="font-heading text-[16px] sm:text-[18px] font-bold"
                        style={{ color: "var(--foreground)" }}
                      >
                        Sardorbek Alimov
                      </h2>
                      <p
                        className="text-[11px] sm:text-[12px]"
                        style={{ color: "var(--pdp-stat-fg-muted)" }}
                      >
                        Shaxsiy hisob ma'lumotlari
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-4">
                    {/* F.I.SH */}
                    <div>
                      <label
                        className="mb-1.5 block text-[11px] font-medium"
                        style={{ color: "var(--pdp-stat-fg-muted)" }}
                      >
                        F.I.SH
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                   outline-none transition-colors focus:border-[#22c55e]"
                        style={{
                          backgroundColor: "var(--pdp-stat-bg)",
                          borderColor: "var(--pdp-card-border)",
                          color: "var(--foreground)",
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          className="mb-1.5 block text-[11px] font-medium"
                          style={{ color: "var(--pdp-stat-fg-muted)" }}
                        >
                          Lavozim
                        </label>
                        <input
                          type="text"
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                     outline-none transition-colors focus:border-[#22c55e]"
                          style={{
                            backgroundColor: "var(--pdp-stat-bg)",
                            borderColor: "var(--pdp-card-border)",
                            color: "var(--foreground)",
                          }}
                        />
                      </div>
                      <div>
                        <label
                          className="mb-1.5 block text-[11px] font-medium"
                          style={{ color: "var(--pdp-stat-fg-muted)" }}
                        >
                          Shahar
                        </label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                     outline-none transition-colors focus:border-[#22c55e]"
                          style={{
                            backgroundColor: "var(--pdp-stat-bg)",
                            borderColor: "var(--pdp-card-border)",
                            color: "var(--foreground)",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Contact Card */}
                <section
                  className="rounded-[16px] border p-5 sm:p-6"
                  style={{
                    backgroundColor: "var(--pdp-card-bg)",
                    borderColor: "var(--pdp-card-border)",
                  }}
                >
                  <h3
                    className="font-heading text-[14px] sm:text-[15px] font-semibold"
                    style={{ color: "var(--foreground)" }}
                  >
                    Kontakt ma'lumotlari
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        className="mb-1.5 block text-[11px] font-medium"
                        style={{ color: "var(--pdp-stat-fg-muted)" }}
                      >
                        Telefon raqam
                      </label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                   outline-none transition-colors focus:border-[#22c55e]"
                        style={{
                          backgroundColor: "var(--pdp-stat-bg)",
                          borderColor: "var(--pdp-card-border)",
                          color: "var(--foreground)",
                        }}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-1.5 block text-[11px] font-medium"
                        style={{ color: "var(--pdp-stat-fg-muted)" }}
                      >
                        Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                   outline-none transition-colors focus:border-[#22c55e]"
                        style={{
                          backgroundColor: "var(--pdp-stat-bg)",
                          borderColor: "var(--pdp-card-border)",
                          color: "var(--foreground)",
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSave}
                      className="pdp-focus inline-flex items-center gap-1.5 rounded-[10px] border
                                 px-4 py-2 text-[12px] font-semibold transition-colors"
                      style={{
                        backgroundColor: "rgba(34,197,94,0.12)",
                        borderColor: "rgba(34,197,94,0.35)",
                        color: "#4ade80",
                      }}
                    >
                      {saved ? (
                        <>
                          <Check className="size-3.5" /> Saqlandi
                        </>
                      ) : (
                        "Saqlash"
                      )}
                    </button>
                  </div>
                </section>
              </>
            ) : (
              <>
                {/* Password Card */}
                <section
                  className="rounded-[16px] border p-5 sm:p-6"
                  style={{
                    backgroundColor: "var(--pdp-card-bg)",
                    borderColor: "var(--pdp-card-border)",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <KeyRound className="size-4 text-[#22c55e]" />
                    <h3
                      className="font-heading text-[14px] sm:text-[15px] font-semibold"
                      style={{ color: "var(--foreground)" }}
                    >
                      Parolni o'zgartirish
                    </h3>
                  </div>

                  <div className="mt-4 space-y-3">
                    <input
                      type="password"
                      value={currentPwd}
                      onChange={(e) => setCurrentPwd(e.target.value)}
                      placeholder="Joriy parol"
                      className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                 outline-none transition-colors focus:border-[#22c55e]"
                      style={{
                        backgroundColor: "var(--pdp-stat-bg)",
                        borderColor: "var(--pdp-card-border)",
                        color: "var(--foreground)",
                      }}
                    />
                    <input
                      type="password"
                      value={newPwd}
                      onChange={(e) => setNewPwd(e.target.value)}
                      placeholder="Yangi parol (Kamida 8 ta belgi)"
                      className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                 outline-none transition-colors focus:border-[#22c55e]"
                      style={{
                        backgroundColor: "var(--pdp-stat-bg)",
                        borderColor: "var(--pdp-card-border)",
                        color: "var(--foreground)",
                      }}
                    />
                    <input
                      type="password"
                      value={confirmPwd}
                      onChange={(e) => setConfirmPwd(e.target.value)}
                      placeholder="Yangi parolni tasdiqlash"
                      className="w-full rounded-[10px] border px-3.5 py-2.5 text-[12.5px]
                                 outline-none transition-colors focus:border-[#22c55e]"
                      style={{
                        backgroundColor: "var(--pdp-stat-bg)",
                        borderColor: "var(--pdp-card-border)",
                        color: "var(--foreground)",
                      }}
                    />

                    <button
                      type="button"
                      className="pdp-focus w-full rounded-[10px] border px-4 py-2.5
                                 text-[12px] font-semibold transition-colors"
                      style={{
                        backgroundColor: "rgba(34,197,94,0.10)",
                        borderColor: "#22c55e",
                        color: "#4ade80",
                      }}
                    >
                      Parolni yangilash
                    </button>
                  </div>
                </section>

                {/* Active Sessions */}
                <section
                  className="rounded-[16px] border p-5 sm:p-6"
                  style={{
                    backgroundColor: "var(--pdp-card-bg)",
                    borderColor: "var(--pdp-card-border)",
                  }}
                >
                  <h3
                    className="font-heading text-[14px] sm:text-[15px] font-semibold"
                    style={{ color: "var(--foreground)" }}
                  >
                    Faol seanslar
                  </h3>

                  <div className="mt-4 space-y-4">
                    {/* Session 1 */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <p
                            className="text-[12.5px] font-semibold"
                            style={{ color: "var(--foreground)" }}
                          >
                            Chrome • macOS
                          </p>
                          <span
                            className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase"
                            style={{
                              backgroundColor: "rgba(34,197,94,0.14)",
                              color: "#4ade80",
                            }}
                          >
                            JORIY
                          </span>
                        </div>
                        <p
                          className="mt-0.5 text-[11px]"
                          style={{ color: "var(--pdp-stat-fg-muted)" }}
                        >
                          Toshkent, UZ • Hozir
                        </p>
                      </div>
                    </div>

                    <div
                      className="h-px w-full"
                      style={{ backgroundColor: "var(--pdp-card-border)" }}
                    />

                    {/* Session 2 */}
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p
                          className="text-[12.5px] font-semibold"
                          style={{ color: "var(--foreground)" }}
                        >
                          Chrome • macOS
                        </p>
                        <p
                          className="mt-0.5 text-[11px]"
                          style={{ color: "var(--pdp-stat-fg-muted)" }}
                        >
                          Toshkent, UZ • 2026-12-16 23:21
                        </p>
                      </div>
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#ef4444]
                                   hover:opacity-80 transition-opacity"
                      >
                        <LogOut className="size-3.5" />
                        Chiqish
                      </button>
                    </div>
                  </div>
                </section>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  );
};

export default TeacherSettings;
