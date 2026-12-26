"use client";

import { useEffect, useRef } from "react";

/** One thing on the whole screen. The browser keeps focus inside and handles Escape. */
export function FullScreen({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Start on the view itself, so no button looks chosen.
    dialog?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-bg outline-none pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] text-fg"
    >
      {children}
    </dialog>
  );
}
