"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

type ToggleProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  name?: string;
  hiddenValue?: string;
  className?: string;
};

export function Toggle({
  checked,
  onChange,
  label,
  description,
  icon,
  ariaLabel,
  disabled = false,
  loading = false,
  name,
  hiddenValue,
  className = "",
}: ToggleProps) {
  const locked = disabled || loading;
  return (
    <div className={`toggle-field ${className}`}>
      <button
        type="button"
        className={`toggle ${checked ? "is-on" : "is-off"}`}
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel || (typeof label === "string" ? label : undefined)}
        aria-disabled={locked}
        disabled={locked}
        onClick={() => onChange(!checked)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!locked) onChange(!checked);
          }
        }}
      >
        <motion.span
          className="toggle-thumb"
          animate={{ x: checked ? 24 : 2 }}
          transition={{ type: "spring", stiffness: 520, damping: 30 }}
        >
          {loading ? <LoaderCircle size={12} className="toggle-spinner" /> : null}
        </motion.span>
      </button>
      {(icon || label || description) && (
        <span className="toggle-copy">
          {icon ? <span className="toggle-icon">{icon}</span> : null}
          {label ? <strong>{label}</strong> : null}
          {description ? <small>{description}</small> : null}
        </span>
      )}
      {name ? <input type="hidden" name={name} value={hiddenValue ?? (checked ? "on" : "")} /> : null}
    </div>
  );
}
