import type { ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

type AuthFieldProps = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
};

export function AuthField({ label, htmlFor, required, optional, hint, error, children, className }: AuthFieldProps) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={htmlFor} className="text-ink-body">
        <span className="type-body-strong">
          {label}
          {required ? <span className="text-accent-ink"> *</span> : null}
          {optional ? <span className="type-caption font-bold text-ink-subtle"> (اختیاری)</span> : null}
        </span>
      </FieldLabel>
      {children}
      {error ? <FieldError className="text-start type-caption font-bold">{error}</FieldError> : null}
      {hint ? <FieldDescription className="text-start type-caption text-ink-muted">{hint}</FieldDescription> : null}
    </Field>
  );
}
