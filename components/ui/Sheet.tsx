"use client";
import { X } from "lucide-react";
import React, { useEffect, useId, useRef } from "react";
import { IconButton } from "./Button";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
};

/** Bottom sheet on phones, centred dialog from md. The native dialog handles focus and Escape. */
export default function Sheet({
  open,
  onClose,
  title,
  subtitle,
  wide = false,
  children,
}: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.focus(); // the sheet itself, so no button starts out highlighted
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      aria-labelledby={id}
      onClose={onClose}
      // Swipes in here should not also change tabs on the page behind
      onTouchStart={(e) => e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`sheet max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-sheet bg-card p-0 text-fg shadow-float focus-visible:ring-0 focus-visible:ring-offset-0 md:rounded-sheet ${
        wide ? "md:max-w-3xl" : "md:max-w-md"
      }`}
    >
      {open && (
        <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2
                id={id}
                className="font-display text-[1.375rem] font-extrabold leading-7 tracking-tight"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-1 text-small text-fg-2">{subtitle}</p>
              )}
            </div>
            <IconButton label="Close" className="-mr-1 -mt-1" onClick={onClose}>
              <X size={20} />
            </IconButton>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
