"use client";

import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, style, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium" style={{ color: "var(--text-sub)" }}>
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn("h-9 w-full rounded-lg px-3 text-sm transition-colors focus:outline-none", className)}
          style={{
            background: "var(--bg-sub)",
            border: `1px solid ${error ? "#f87171" : "var(--border)"}`,
            color: "var(--text)",
            ...style,
          }}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs" style={{ color: "var(--text-muted)" }}>{hint}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, style, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium" style={{ color: "var(--text-sub)" }}>
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn("w-full rounded-lg px-3 py-2 text-sm transition-colors resize-none focus:outline-none", className)}
          style={{
            background: "var(--bg-sub)",
            border: `1px solid ${error ? "#f87171" : "var(--border)"}`,
            color: "var(--text)",
            ...style,
          }}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs" style={{ color: "var(--text-muted)" }}>{hint}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, style, children, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-medium" style={{ color: "var(--text-sub)" }}>
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn("h-9 w-full rounded-lg px-3 text-sm transition-colors focus:outline-none cursor-pointer appearance-none", className)}
          style={{
            background: "var(--bg-sub)",
            border: `1px solid ${error ? "#f87171" : "var(--border)"}`,
            color: "var(--text)",
            ...style,
          }}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-xs text-red-500">{error}</p>}
        {hint && !error && <p className="text-xs" style={{ color: "var(--text-muted)" }}>{hint}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";
