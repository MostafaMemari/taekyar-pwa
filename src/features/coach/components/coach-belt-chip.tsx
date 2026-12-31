import { BeltStrip } from "@/components/shared/taekyar-mark";
import type { StudentBeltMeta } from "@/lib/student-belts";

export function CoachBeltChip({ belt, label }: { belt: StudentBeltMeta; label: string }) {
  return (
    <span className="meta-glass">
      <BeltStrip
        color={belt.color}
        bottomColor={belt.bottomColor}
        outline="rgba(255,255,255,0.32)"
        stripes={belt.stripeCount}
        className="w-9 shrink-0"
      />
      <span>
        کمربند <b className="font-bold text-white">{label}</b>
      </span>
    </span>
  );
}
