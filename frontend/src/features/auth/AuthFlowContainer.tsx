import { useState, useCallback, useRef, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ForgotPasswordStep } from "./steps/ForgotPasswordStep";
import { SetNewPasswordStep } from "./steps/SetNewPasswordStep";
import { PasswordUpdatedStep } from "./steps/PasswordUpdatedStep";
import { WorkspaceLoadingStep } from "./steps/WorkspaceLoadingStep";
import { LegalModal, type LegalTab } from "../../shared/ui/LegalModal";
import { useAuthPrivacyStore } from "../../shared/store/privacy/useAuthPrivacy";
import { LoginStep } from "./steps/LoginStep";
import { VerifyCodeStep } from "./steps/VerifyCodeStep";

export type AuthStep =
  | "login"
  | "forgot-password"
  | "verify-code"
  | "set-new-password"
  | "password-updated"
  | "workspace-loading";

const STEP_ORDER: AuthStep[] = [
  "login",
  "forgot-password",
  "verify-code",
  "set-new-password",
  "password-updated",
  "workspace-loading",
];

export function AuthFlowContainer() {
  const [step, setStep] = useState<AuthStep>("login");

  const lastLegalTab = useAuthPrivacyStore((s) => s.lastLegalTab);
  const acceptLegal = useAuthPrivacyStore((s) => s.acceptLegal);
  const setLastLegalTab = useAuthPrivacyStore((s) => s.setLastLegalTab);

  const [legalOpen, setLegalOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab>(lastLegalTab);

  const containerRef = useRef<HTMLDivElement>(null);
  const prevStepRef = useRef<AuthStep>("login");
  const directionRef = useRef<1 | -1>(1);

  const openLegal = useCallback(
    (tab: LegalTab) => {
      setLegalTab(tab);
      setLastLegalTab(tab);
      setLegalOpen(true);
    },
    [setLastLegalTab],
  );

  const closeLegal = useCallback(() => setLegalOpen(false), []);

  const handleAccept = useCallback(() => {
    acceptLegal(legalTab);
    setLegalOpen(false);
  }, [acceptLegal, legalTab]);

  const go = useCallback(
    (next: AuthStep) => {
      const currentIndex = STEP_ORDER.indexOf(step);
      const nextIndex = STEP_ORDER.indexOf(next);

      directionRef.current = nextIndex > currentIndex ? 1 : -1;
      prevStepRef.current = step;

      setStep(next);
    },
    [step],
  );

  useLayoutEffect(() => {
    if (!containerRef.current || step === prevStepRef.current) return;

    const root = containerRef.current;
    const mm = gsap.matchMedia();
    const dir = directionRef.current;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      root.scrollTo({ top: 0 });

      const ctx = gsap.context(() => {
        gsap.fromTo(
          root,
          { x: dir * 24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.35,
            ease: "power2.out",
            onStart: () => {
              root.style.willChange = "transform, opacity";
            },
            onComplete: () => {
              root.style.willChange = "auto";
            },
          },
        );
      }, root);

      return () => ctx.revert();
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      root.scrollTo({ top: 0 });
      gsap.set(root, { clearProps: "all", opacity: 1, x: 0 });
    });

    return () => mm.revert();
  }, [step]);

  const renderStep = () => {
    switch (step) {
      case "login":
        return (
          <LoginStep
            onSuccess={() => go("workspace-loading")}
            onForgotPassword={() => go("forgot-password")}
          />
        );

      case "forgot-password":
        return (
          <ForgotPasswordStep
            onSendCode={() => go("verify-code")}
            onBackToLogin={() => go("login")}
          />
        );

      case "verify-code":
        return (
          <VerifyCodeStep
            onVerify={() => go("set-new-password")}
            onBackToLogin={() => go("login")}
          />
        );

      case "set-new-password":
        return <SetNewPasswordStep onUpdate={() => go("password-updated")} />;

      case "password-updated":
        return <PasswordUpdatedStep onBackToLogin={() => go("login")} />;

      case "workspace-loading":
        return <WorkspaceLoadingStep />;

      default:
        return null;
    }
  };

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col">
      {renderStep()}
      <LegalModal
        open={legalOpen}
        tab={legalTab}
        onTabChange={(tab) => {
          setLegalTab(tab);
          setLastLegalTab(tab);
        }}
        onClose={closeLegal}
        onAccept={handleAccept}
      />
    </div>
  );
}
