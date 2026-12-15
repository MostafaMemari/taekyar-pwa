"use client";

import { RouteErrorScreen } from "@/components/shared/route-error-screen";

export default function CoachError({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteErrorScreen error={error} retry={retry} homeHref="/coach" homeLabel="بازگشت به داشبورد" />;
}
