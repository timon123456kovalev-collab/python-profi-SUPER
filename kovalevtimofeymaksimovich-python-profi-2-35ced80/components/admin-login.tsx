"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  KeyRound,
  Loader2,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminLoginSchema } from "@/lib/validation/admin";

interface AdminLoginProps {
  configured: boolean;
  unavailableMessage: string;
}

export function AdminLogin({
  configured,
  unavailableMessage,
}: AdminLoginProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!configured) {
      setError(unavailableMessage);
      toast.error(unavailableMessage);
      return;
    }

    const parsed = adminLoginSchema.safeParse({ password });
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Введите пароль";
      setError(message);
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Не удалось войти");
      }

      toast.success("Доступ к заявкам открыт");
      router.refresh();
    } catch (loginError) {
      const message =
        loginError instanceof Error
          ? loginError.message
          : "Не удалось войти. Попробуйте позже.";
      setError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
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
              <LockKeyhole className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Заявки на оплату</h1>
              <p className="text-sm text-slate-400">
                Страница продавца. Введите пароль, чтобы увидеть заявки.
              </p>
            </div>
          </div>

          {!configured ? (
            <div className="flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-3 text-sm text-amber-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{unavailableMessage}</span>
            </div>
          ) : null}

          {error && configured ? (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-3 text-sm text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-sm font-medium text-slate-200"
              >
                Пароль продавца
              </label>
              <Input
                id="admin-password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Введите пароль"
                autoComplete="current-password"
                required
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting || !configured}
              className="h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 text-base font-bold text-slate-950 transition hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Проверяем пароль…
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Открыть заявки
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
