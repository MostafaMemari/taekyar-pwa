import type { ReactNode } from "react";

export function FilterSheetSection({
  icon,
  title,
  hint,
  children,
}: {
  icon?: ReactNode;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="flex items-center gap-1.5 type-section text-ink-muted">
        {icon}
        {title}
        {hint ? <span className="type-micro font-medium text-ink-subtle">{hint}</span> : null}
      </h3>
      {children}
    </section>
  );
}
