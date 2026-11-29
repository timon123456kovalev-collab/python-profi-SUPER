"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentBrowserUser, loginBrowserUser } from "@/lib/browser-auth";
import { loginSchema } from "@/lib/validation/auth";

export function LoginForm() {
  const router = useRouter();
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (getCurrentBrowserUser()) {
      router.replace("/profile");
    }
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ account, password });
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Проверьте данные";
      setFormError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);
    try {
      await loginBrowserUser(parsed.data.account, parsed.data.password);

      toast.success("Вы вошли в профиль");
      router.push("/profile");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Не удалось войти. Попробуйте позже.";
      setFormError(message);
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {formError ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-3 text-sm text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label
            htmlFor="login-account"
            className="text-sm font-medium text-slate-200"
          >
            Аккаунт
          </label>
          <Input
            id="login-account"
            name="account"
            autoComplete="username"
            placeholder="alexey_ivanov"
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            className="border-white/15 bg-white/5 text-white placeholder:text-slate-500"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-slate-200"
          >
            Пароль
          </label>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Ваш пароль"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="border-white/15 bg-white/5 text-white placeholder:text-slate-500"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="h-12 w-full gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 text-base font-bold text-slate-950 shadow-[0_0_35px_-8px_rgba(34,211,238,0.8)] transition hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Входим…
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Войти
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-400">
        Ещё не зарегистрированы?{" "}
        <Link
          href="/register"
          className="font-medium text-cyan-300 underline-offset-4 hover:underline"
        >
          Перейти к регистрации
        </Link>
      </p>
    </div>
  );
}
