import Link from "next/link";
import { Icon } from "@/components/icons";

/** Page width and gutters. Everything on a page lines up to this. */
export const wrap =
  "mx-auto w-full max-w-6xl pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] sm:px-8";

export const input =
  "min-h-12 w-full min-w-0 rounded-[0.625rem] border border-field bg-card px-3.5 py-2.5 text-base text-fg placeholder:text-fg/65 focus-visible:outline-offset-0";
/** Safari ignores padding on its own select, so this draws the arrow instead. */
export const select = `${input} select-arrow appearance-none pr-10`;

const control =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[0.625rem] px-4 py-2 text-base font-semibold disabled:opacity-55";
export const btn = `${control} key key-primary whitespace-nowrap bg-primary px-5 text-primary-fg hover:bg-primary-hover`;
export const btnGhost = `${control} key bg-card text-fg hover:[--key-edge:var(--fg)]`;
/** For the choices that should not compete with the main action. */
export const btnQuiet = `${control} px-2.5! font-medium! underline decoration-1 underline-offset-4 hover:decoration-2 active:opacity-70`;
/** One option out of a few. Use with aria-pressed. */
export const choice = `${btnGhost} aria-pressed:bg-primary aria-pressed:text-primary-fg`;

export const label = "text-[0.9375rem] font-semibold";
export const pageTitle = "display text-4xl leading-[1.05] sm:text-5xl";
export const sectionTitle = "display text-2xl leading-tight";
/** The one sentence that matters most on a screen. */
export const bigTitle =
  "display text-4xl leading-[1.05] sm:text-6xl lg:text-7xl";

/** The coloured paper at the head of a page. One on each screen. */
export function Sheet({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="relative z-10 mb-14 sm:mb-16">
      <div className="sheet">
        <div className={`${wrap} pb-9 pt-5 sm:pb-12 sm:pt-8 ${className}`}>
          {children}
        </div>
      </div>
      <div className="torn" />
    </div>
  );
}

/** Everything under the sheet. */
export function Below({ children }: { children: React.ReactNode }) {
  return <div className={`${wrap} space-y-14 sm:space-y-16`}>{children}</div>;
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
      className={`animate-pulse rounded-[0.625rem] bg-rule motion-reduce:animate-none ${className}`}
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
      className="mt-3 w-fit rounded-[0.625rem] bg-card px-3.5 py-2.5 font-medium text-danger"
    >
      {children}
    </p>
  ) : null;
}

/** What just happened, on a slip of today's paper. */
export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="status"
      className="sheet mt-4 max-w-2xl rounded-[0.625rem] px-4 py-3 font-medium empty:hidden"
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

/** The sheet with a page's name on it. `children` sit under the name. */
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
    <Sheet>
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
          {note ? <p className="mt-2 text-lg">{note}</p> : null}
        </div>
        {aside}
      </header>
      {children}
    </Sheet>
  );
}
