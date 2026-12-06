export function AuthFormError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-4 rounded-(--ui-control-radius) bg-destructive/10 px-3 py-2 text-[12px] font-semibold text-destructive">
      {message}
    </p>
  );
}
