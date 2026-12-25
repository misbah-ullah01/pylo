"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { fieldInput, fieldLabel } from "@/components/ui/fieldStyles";

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** "current" signs in. "new" is for choosing one, so a saved password must not appear. */
  kind: "current" | "new";
  help?: React.ReactNode;
}

/**
 * The only password box on the site. It stays read-only until someone goes to it,
 * because browsers otherwise drop a saved password into it as the page opens,
 * even when the account belongs to another person.
 */
export function PasswordField({ id, label, value, onChange, kind, help }: PasswordFieldProps) {
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={kind === "new" ? "new-password" : "password"}
          type={visible ? "text" : "password"}
          autoComplete={`${kind}-password`}
          required
          readOnly={!touched}
          onPointerDown={() => setTouched(true)}
          onFocus={() => setTouched(true)}
          minLength={kind === "new" ? 8 : 1}
          maxLength={128}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={help ? `${id}-help` : undefined}
          className={`${fieldInput} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide what I typed" : "Show what I typed"}
          className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-ink-muted hover:text-ink cursor-pointer"
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      {help && (
        <p id={`${id}-help`} className="text-ink-muted mt-1.5">
          {help}
        </p>
      )}
    </div>
  );
}
