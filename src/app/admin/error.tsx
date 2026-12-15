"use client";

import { RouteErrorScreen } from "@/components/shared/route-error-screen";

export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  return <RouteErrorScreen error={error} retry={retry} homeHref="/admin" homeLabel="بازگشت به پنل مدیریت" />;
}
