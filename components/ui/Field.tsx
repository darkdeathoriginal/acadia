"use client";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import React, { useId, useState } from "react";

const control =
  "w-full rounded-control border bg-raised px-3 text-ink placeholder:text-ink-3 focus:outline-none focus:ring-2 focus:ring-pen disabled:opacity-60";

const Label = ({ htmlFor, children }) => (
  <label
    htmlFor={htmlFor}
    className="mb-1.5 block text-small font-medium text-ink-2"
  >
    {children}
  </label>
);

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

/** Labelled input. Passwords get a show/hide toggle. */
export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField({ label, error, type = "text", ...props }, ref) {
    const id = useId();
    const [show, setShow] = useState(false);
    const isPassword = type === "password";

    return (
      <div>
        <Label htmlFor={id}>{label}</Label>
        <div className="relative">
          <input
            ref={ref}
            id={id}
            type={isPassword && show ? "text" : type}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${control} h-12 ${isPassword ? "pr-12" : ""} ${
              error ? "border-redpen" : "border-edge"
            }`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              aria-label={show ? "Hide password" : "Show password"}
              onClick={() => setShow((s) => !s)}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-control text-ink-3 hover:text-ink"
            >
              {show ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}
        </div>
        {error && (
          <p id={`${id}-error`} className="mt-1.5 text-small text-redpen">
            {error}
          </p>
        )}
      </div>
    );
  }
);

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  /** Keep the label for screen readers only, e.g. inside a table row. */
  hideLabel?: boolean;
};

export function Select({ label, hideLabel, children, ...props }: SelectProps) {
  const id = useId();
  return (
    <div>
      {!hideLabel && <Label htmlFor={id}>{label}</Label>}
      <div className="relative">
        <select
          id={id}
          aria-label={hideLabel ? label : undefined}
          className={`${control} h-12 appearance-none border-edge pr-10`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          size={20}
          className="pointer-events-none absolute right-3 top-3.5 text-ink-3"
        />
      </div>
    </div>
  );
}

export function TextArea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <textarea id={id} className={`${control} border-edge py-3`} {...props} />
    </div>
  );
}
