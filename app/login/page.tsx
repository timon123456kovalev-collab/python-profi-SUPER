import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LogIn } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Вход — Питон-профи",
  description: "Вход в профиль ученика по аккаунту и паролю.",
};

export default function LoginPage() {
  return (
    <div className="relative overflow-hidden bg-[#05050b] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(55% 45% at 15% 0%, rgba(34,211,238,0.16) 0%, transparent 60%), radial-gradient(45% 45% at 85% 10%, rgba(217,70,239,0.14) 0%, transparent 60%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-md space-y-6 px-4 py-12 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          На главную
        </Link>

        <Card className="border border-cyan-400/20 bg-slate-900/70 py-0 text-white ring-1 ring-cyan-400/15">
          <CardContent className="space-y-6 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-cyan-300">
                <LogIn className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Вход в профиль</h1>
                <p className="text-sm text-slate-400">
                  Аккаунт и пароль, указанные при регистрации.
                </p>
              </div>
            </div>

            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
