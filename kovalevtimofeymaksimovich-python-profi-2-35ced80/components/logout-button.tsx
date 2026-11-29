"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { logoutBrowserUser } from "@/lib/browser-auth";

export function LogoutButton() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  function handleLogout() {
    setSubmitting(true);
    try {
      logoutBrowserUser();
      toast.success("Вы вышли из профиля");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Не удалось выйти");
      setSubmitting(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleLogout}
      disabled={submitting}
      className="gap-2 rounded-xl border-white/15 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white"
    >
      {submitting ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      Выйти
    </Button>
  );
}
