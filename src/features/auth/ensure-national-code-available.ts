import { toast } from "@/components/ding-toaster";
import { checkNationalCodeAvailability } from "@/features/auth/api";
import { apiErrorMessage } from "@/lib/api/client";

export async function ensureNationalCodeAvailable(nationalCode: string, role: "COACH" | "STUDENT", onLogin: () => void): Promise<boolean> {
  try {
    if ((await checkNationalCodeAvailability(nationalCode, role)).available) return true;

    toast.error("این کد ملی قبلاً ثبت شده است", {
      description: "وارد حساب کاربری خود شوید",
      action: { label: "ورود", onClick: onLogin },
    });
  } catch (error) {
    toast.error(apiErrorMessage(error));
  }

  return false;
}
