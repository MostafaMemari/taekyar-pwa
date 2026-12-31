import { createContext, type ReactNode, useContext, useId } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

type AuthFieldContextValue = {
  invalid: boolean;
  required: boolean;
  describedBy?: string;
};

const AuthFieldContext = createContext<AuthFieldContextValue | null>(null);

export function useAuthFieldContext() {
  return useContext(AuthFieldContext);
}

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
  const autoId = useId();
  const errorId = `${htmlFor ?? autoId}-error`;
  const hintId = `${htmlFor ?? autoId}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");

  return (
    <Field className={className}>
      <FieldLabel htmlFor={htmlFor} className="text-ink-body">
        <span className="type-body-strong">
          {label}
          {required ? <span className="text-accent-ink"> *</span> : null}
          {optional ? <span className="type-caption font-bold text-ink-subtle"> (اختیاری)</span> : null}
        </span>
      </FieldLabel>
      <AuthFieldContext.Provider value={{ invalid: Boolean(error), required: Boolean(required), describedBy: describedBy || undefined }}>
        {children}
      </AuthFieldContext.Provider>
      {error ? (
        <FieldError id={errorId} className="text-start type-caption font-bold">
          {error}
        </FieldError>
      ) : null}
      {hint ? (
        <FieldDescription id={hintId} className="text-start type-caption text-balance text-ink-muted md:text-pretty">
          {hint}
        </FieldDescription>
      ) : null}
    </Field>
  );
}
