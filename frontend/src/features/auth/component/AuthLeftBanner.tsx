import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { gsap } from "gsap";
import logo from "../../../shared/assets/logos/logo.png";

const TAGS = [
  "Frontend",
  "Backend",
  "Mobile",
  "UI/UX",
  "Data & AI",
  "DevOps",
  "QA",
  "Product",
  "Design",
  "Cloud",
  "Security",
  "Testing",
  "Agile",
  "Vue",
];

export function AuthLeftBanner() {
  const { t, i18n } = useTranslation();

  const rootRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState("");

  const titleRef = useRef<HTMLHeadingElement>(null);
  const swapRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef(false);

  // Рефы для 3D-сферы
  const sphereContainerRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLDivElement | null)[]>([]);
  const animFrameRef = useRef<number>(0);
  const mousePos = useRef({ x: 0, y: 0 });
  const rotation = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const timeStr = new Intl.DateTimeFormat(i18n.language, {
        timeZone: "Asia/Tashkent",
        hour: "2-digit",
        minute: "2-digit",
      }).format(now);
      setTime(timeStr);
    };
    update();
    const int = setInterval(update, 60000);
    return () => clearInterval(int);
  }, [i18n.language]);

  // 3D Сфера
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return;

    const container = sphereContainerRef.current;
    if (!container) return;

    const items = TAGS.map((_, i) => {
      const phi = Math.acos(-1 + (2 * i) / TAGS.length);
      const theta = Math.sqrt(TAGS.length * Math.PI) * phi;
      return { phi, theta };
    });

    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mousePos.current.x =
        (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      mousePos.current.y =
        (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    };

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", () => {
      mousePos.current = { x: 0, y: 0 };
    });

    let timeAcc = 0;
    const render = () => {
      timeAcc += 0.005;
      rotation.current.x +=
        (mousePos.current.y * 0.5 - rotation.current.x) * 0.05;
      rotation.current.y +=
        (mousePos.current.x * 0.5 - rotation.current.y) * 0.05;
      const radius = 110;

      items.forEach((item, i) => {
        const el = tagRefs.current[i];
        if (!el) return;
        const theta = item.theta + timeAcc + rotation.current.y;
        const phi = item.phi + rotation.current.x;
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);

        const scale = 0.6 + ((z + radius) / (2 * radius)) * 0.6;
        const opacity = 0.2 + ((z + radius) / (2 * radius)) * 0.8;

        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
        el.style.opacity = `${opacity}`;
        el.style.zIndex = `${Math.round(z + radius)}`;
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      container.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".stagger-item", {
          y: 16,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: "power3.out",
          delay: 0.1,
        });
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      // BU YERDA text-white OLIB TASHLANDI
      className="relative flex h-full min-h-[36rem] w-full flex-col justify-between overflow-hidden p-[clamp(1.5rem,3.2vw,3.5rem)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div data-depth="30" className="absolute -left-40 -top-40">
          <div className="orb-a h-[34rem] w-[34rem] rounded-full bg-[#00b533]/[0.10] blur-[140px]" />
        </div>
        <div data-depth="-34" className="absolute -bottom-48 -right-32">
          <div className="orb-b h-[32rem] w-[32rem] rounded-full bg-[#00b533]/[0.07] blur-[140px]" />
        </div>
        <div data-depth="18" className="absolute right-1/4 top-1/3">
          <div className="orb-c h-[20rem] w-[20rem] rounded-full bg-[#0ea5a4]/[0.06] blur-[120px]" />
        </div>
        <div className="pdp-grid-mask opacity-70">
          <div className="pdp-grid" />
        </div>
        <div
          ref={spotRef}
          className="absolute left-0 top-0 h-[34rem] w-[34rem] rounded-full opacity-0 will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(0,181,51,0.10) 0%, transparent 62%)",
          }}
        />
      </div>

      {/* BU GRADIENT LIGHT THEME DA KO'RINMAYDI, DARK THEME DA QORAYTIRADI */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-background/95 via-background/82 to-transparent dark:from-[#05070c]/95 dark:via-[#05070c]/82"
      />

      <header className="stagger-item relative z-10 flex items-center justify-between gap-4">
        <div className="group flex cursor-default items-center gap-3">
          <div className="h-12 w-12">
            <img src={logo} alt="PDP" className="h-full w-full object-cover" />
          </div>

          <div className="flex flex-col justify-center leading-tight">
            <span className="font-heading text-[16px] font-bold tracking-tight text-foreground transition-colors group-hover:text-[#00AE32]">
              PDP
            </span>
            <span className="text-[18px] font-medium text-[#00AE32] transition-colors group-hover:text-foreground">
              Academy
            </span>
          </div>
        </div>
      </header>

      <main
        className="relative z-10 my-auto max-w-[27rem] py-8"
        onPointerEnter={() => {
          hoverRef.current = true;
        }}
        onPointerLeave={() => {
          hoverRef.current = false;
        }}
        onFocusCapture={() => {
          hoverRef.current = true;
        }}
        onBlurCapture={() => {
          hoverRef.current = false;
        }}
      >
        <h2
          ref={titleRef}
          className="pdp-title mt-7 font-heading font-semibold leading-[1.04] tracking-[-0.02em] [transform-style:preserve-3d]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="word inline-block will-change-transform text-foreground">
              Personal
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="word inline-block will-change-transform text-foreground">
              Development
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span className="word inline-block will-change-transform">
              <span className="text-[#00b533]">Process</span>
            </span>
          </span>
        </h2>
        <span
          aria-hidden
          className="line-grow mt-4 block h-px w-24 bg-gradient-to-r from-foreground/20 to-transparent"
        />
      </main>

      {/* СДЕЛАТЬ ПО БОЛЬШЕ */}

      <div className="relative z-10">
        {/* 3D Сфера */}
        <div
          ref={sphereContainerRef}
          className="stagger-item mb-6 h-[200px] relative flex items-center justify-center"
          style={{ perspective: "1200px" }}
        >
          {TAGS.map((tag, i) => (
            <div
              key={tag}
              ref={(el) => {
                tagRefs.current[i] = el;
              }}
              // LIGHT THEME UCHUN TO'QROQ FON VA MATN RANGI
              className="absolute rounded-lg border border-black/[0.08] dark:border-white/[0.08] 
                         bg-black/[0.03] dark:bg-white/[0.03] 
                         px-3 py-1.5 text-[11px] font-medium tracking-wide 
                         text-muted-foreground hover:text-foreground
                         backdrop-blur-md transition-colors 
                         hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/10 
                         cursor-default shadow-lg whitespace-nowrap will-change-transform"
              style={{
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                transform: "translate3d(0,0,-9999px) scale(0)",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
