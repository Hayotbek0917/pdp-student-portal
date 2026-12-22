import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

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
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--background)] p-6 text-center text-[var(--foreground)]">
          <h1 className="text-xl font-bold">Kutilmagan xatolik yuz berdi</h1>
          <p className="max-w-md text-sm text-[var(--muted-foreground)]">
            Sahifani qayta yuklab ko&apos;ring. Muammo davom etsa, qo&apos;llab-quvvatlash
            bo&apos;limiga murojaat qiling.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-[#00b533] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Qayta yuklash
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
