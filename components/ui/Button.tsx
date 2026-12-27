import React from "react";
import Spinner from "../spinner";

const variants = {
  primary:
    "bg-accent text-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_10px_20px_-10px_rgb(var(--accent)/0.7)] hover:brightness-110",
  secondary: "bg-well text-fg hover:brightness-110",
};

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  loading?: boolean;
};

export function buttonClass(variant: keyof typeof variants = "primary") {
  return `inline-flex h-[3.25rem] items-center justify-center gap-2 rounded-control px-6 font-display font-bold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${variants[variant]}`;
}

export default function Button({
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

const iconTones = {
  well: "bg-well text-fg",
  card: "bg-card text-fg shadow-card",
  plain: "text-fg-3 hover:text-fg",
};

/** Round, icon-only button. `label` is required: it is the accessible name. */
export function IconButton({
  label,
  tone = "well",
  className = "",
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  tone?: keyof typeof iconTones;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-40 ${iconTones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
