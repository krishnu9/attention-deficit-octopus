export const card = "rounded-2xl border border-border bg-card p-5 sm:p-6";
export const input =
  "min-h-11 w-full min-w-0 rounded-xl border border-field bg-card px-3.5 py-2.5 text-base placeholder:text-muted focus-visible:border-accent focus-visible:outline-offset-0";
/** Safari ignores padding on its own select, so this draws the arrow instead. */
export const select = `${input} select-arrow appearance-none pr-10`;

const control =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-base font-semibold transition-colors disabled:opacity-50";
export const btn = `${control} whitespace-nowrap bg-accent text-accent-fg hover:bg-ink hover:text-ink-fg`;
export const btnGhost = `${control} border border-field bg-card hover:border-accent hover:bg-tint`;
/** For the choices that should not compete with the main action. */
export const btnQuiet = `${control} px-2.5! font-medium! text-muted underline decoration-field/50 underline-offset-4 hover:text-fg hover:decoration-current`;
/** One option out of a few. Use with aria-pressed. */
export const choice = `${btnGhost} aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-fg`;

export const label = "text-sm font-semibold text-muted";
export const pageTitle =
  "font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl";
export const sectionTitle = "font-display text-xl font-bold tracking-tight";

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`${card} ${className}`}>{children}</section>;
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
      className={`animate-pulse rounded-lg bg-border/60 motion-reduce:animate-none ${className}`}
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
        <button type="button" className="font-semibold text-accent underline underline-offset-4" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </p>
  );
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  return children ? (
    <p role="alert" className="text-danger">
      {children}
    </p>
  ) : null;
}

export function PageHeader({
  title,
  children,
  hint,
}: {
  title: string;
  children?: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <header>
      <div className="flex items-center gap-1">
        <h1 className={pageTitle}>{title}</h1>
        {hint}
      </div>
      {children ? <p className="mt-1 text-muted">{children}</p> : null}
    </header>
  );
}
