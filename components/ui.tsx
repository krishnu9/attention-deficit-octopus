import Link from "next/link";
import { Icon } from "@/components/icons";

/** Page width and gutters. Everything on a page lines up to this. */
export const wrap =
  "mx-auto w-full max-w-6xl pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8";

export const input =
  "min-h-12 w-full min-w-0 rounded-xl border border-field bg-card px-3.5 py-2.5 text-base text-fg placeholder:text-fg/65 focus-visible:outline-offset-0";
/** Safari ignores padding on its own select, so this draws the arrow instead. */
export const select = `${input} select-arrow appearance-none pr-10`;

const control =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-base font-semibold disabled:opacity-55";
export const btn = `${control} whitespace-nowrap bg-fg px-5 text-paper hover:bg-fg/88`;
export const btnGhost = `${control} bg-wash text-fg hover:bg-wash-strong`;
/** For the choices that should not compete with the main action. */
export const btnQuiet = `${control} px-2.5! font-medium! underline decoration-1 underline-offset-4 hover:decoration-2 active:opacity-70`;
/** One option out of a few. Use with aria-pressed. */
export const choice = `${btnGhost} aria-pressed:bg-fg aria-pressed:text-paper`;

export const label = "text-[0.9375rem] font-semibold";
export const pageTitle = "display text-4xl leading-[1.05] sm:text-5xl";
export const sectionTitle = "display text-2xl leading-tight";
/** The one sentence that matters most on a screen. */
export const bigTitle =
  "display text-[2.625rem] leading-none sm:text-7xl lg:text-[5.25rem] lg:leading-[0.96]";

/** The top of a page: what it is about, and the main thing to do there. */
export function Stage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`${wrap} pb-12 pt-3 sm:pb-16 sm:pt-8 ${className}`}>
      {children}
    </div>
  );
}

/** Everything under the stage. */
export function Below({ children }: { children: React.ReactNode }) {
  return <div className={`${wrap} space-y-14 sm:space-y-20`}>{children}</div>;
}

/** A part of a page: its name in the margin, its contents beside it. */
export function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-x-10 gap-y-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <h2 className={sectionTitle}>
        {title}
        {hint}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className={`h-4 w-4 animate-spin motion-reduce:animate-none ${className}`}
    >
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-wash motion-reduce:animate-none ${className}`}
    />
  );
}

export function BusyButton({
  busy = false,
  className = btn,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      {...props}
      disabled={props.disabled || busy}
      aria-busy={busy}
      className={className}
    >
      {busy ? <Spinner /> : null}
      {children}
    </button>
  );
}

export function LoadError({
  message = "Could not load this page.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <p className="text-muted">
      {message}{" "}
      {onRetry ? (
        <button
          type="button"
          className="font-semibold text-fg underline underline-offset-4"
          onClick={onRetry}
        >
          Retry
        </button>
      ) : null}
    </p>
  );
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  return children ? (
    <p
      role="alert"
      className="mt-3 w-fit rounded-xl bg-card px-3.5 py-2.5 font-medium text-danger"
    >
      {children}
    </p>
  ) : null;
}

/** What just happened. */
export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="mt-4 max-w-2xl rounded-xl bg-wash px-4 py-3 font-medium empty:hidden"
    >
      {children}
    </p>
  );
}

/** A named part inside a topic of Settings. */
export function Part({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-2 text-lg font-semibold">
        {title}
        {hint}
      </h3>
      {children}
    </section>
  );
}

/** A page's name. `children` sit under it. */
export function PageHeader({
  title,
  note,
  hint,
  aside,
  back,
  children,
}: {
  title: string;
  note?: string;
  hint?: React.ReactNode;
  aside?: React.ReactNode;
  /** The page that this one was opened from. */
  back?: { href: string; name: string };
  children?: React.ReactNode;
}) {
  return (
    <Stage>
      {back ? (
        <Link href={back.href} className={`${btnQuiet} -ml-2.5 mb-2`}>
          <Icon name="back" className="h-5 w-5" />
          {back.name}
        </Link>
      ) : null}
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className={pageTitle}>
            {title}
            {hint}
          </h1>
          {note ? <p className="mt-2 text-lg text-muted">{note}</p> : null}
        </div>
        {aside}
      </header>
      {children}
    </Stage>
  );
}
