export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only type-body-strong focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:inline-flex focus:h-11 focus:items-center focus:rounded-(--ui-control-radius) focus:border focus:border-[var(--card-line)] focus:bg-card focus:px-4 focus:text-ink focus:shadow-(--ui-card-shadow)"
    >
      رفتن به محتوای اصلی
    </a>
  );
}
