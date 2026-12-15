import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { InvitationsList } from "@/features/coach/components/students/invitations-list";

export const metadata = { title: "دعوت نامه های من" };

export default function InvitationsPage() {
  return (
    <main>
      <div className={`min-h-dvh px-4 pb-44 pt-[max(1rem,env(safe-area-inset-top))] ${PAGE_ENTER}`}>
        <CoachPageHeader
          title="دعوت نامه های من"
          backHref="/coach/students"
          action={
            <Button
              variant="brand"
              size="sm"
              className="h-8 rounded-(--ui-control-radius) px-3 type-caption font-bold tap-target"
              render={<Link href="/coach/students/invite" />}
              nativeButton={false}
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              دعوت نامه جدید
            </Button>
          }
        />
        <InvitationsList />
      </div>
    </main>
  );
}
