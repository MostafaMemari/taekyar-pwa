import { AdminTabBar } from "@/features/admin/components/admin-tab-bar";
import { RequireSession } from "@/features/auth/components/require-session";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RequireSession forRole="ADMIN">
      <div className="app-frame">
        {children}
        <AdminTabBar />
      </div>
    </RequireSession>
  );
}
