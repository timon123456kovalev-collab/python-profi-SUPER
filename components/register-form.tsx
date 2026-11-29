"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getCurrentBrowserUser,
  hasConfirmedBrowserPayment,
  registerBrowserUser,
} from "@/lib/browser-auth";
import { registerSchema } from "@/lib/validation/auth";

const inputClassName =
  "border-white/15 bg-white/5 text-white placeholder:text-slate-500";

export function RegisterForm() {
  const router = useRouter();
  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [patronymic, setPatronymic] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [account, setAccount] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (getCurrentBrowserUser()) {
      router.replace("/profile");
    }
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (!hasConfirmedBrowserPayment()) {
      const message =
        "Регистрация доступна только после подтверждённой оплаты курса.";
      setFormError(message);
      toast.error(message);
      return;
    }

    const parsed = registerSchema.safeParse({
      lastName,
      firstName,
      patronymic,
      birthDate,
      account,
      email,
      password,
    });
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Проверьте данные регистрации";
      setFormError(message);
      toast.error(message);
      return;
    }

    setSubmitting(true);
    try {
      await registerBrowserUser(parsed.data);

      toast.success("Аккаунт создан. Добро пожаловать в профиль!");
      router.push("/profile");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Не удалось создать аккаунт. Попробуйте позже.";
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
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="register-last-name"
              className="text-sm font-medium text-slate-200"
            >
              Фамилия
            </label>
            <Input
              id="register-last-name"
              name="lastName"
              autoComplete="family-name"
              placeholder="Иванов"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-first-name"
              className="text-sm font-medium text-slate-200"
            >
              Имя
            </label>
            <Input
              id="register-first-name"
              name="firstName"
              autoComplete="given-name"
              placeholder="Алексей"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className={inputClassName}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="register-patronymic"
              className="text-sm font-medium text-slate-200"
            >
              Отчество
            </label>
            <Input
              id="register-patronymic"
              name="patronymic"
              autoComplete="additional-name"
              placeholder="Сергеевич"
              value={patronymic}
              onChange={(event) => setPatronymic(event.target.value)}
              className={inputClassName}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-birth-date"
            className="text-sm font-medium text-slate-200"
          >
            Дата рождения
          </label>
          <Input
            id="register-birth-date"
            name="birthDate"
            type="date"
            autoComplete="bday"
            max={today}
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-account"
            className="text-sm font-medium text-slate-200"
          >
            Аккаунт (логин)
          </label>
          <Input
            id="register-account"
            name="account"
            autoComplete="username"
            placeholder="alexey_ivanov"
            value={account}
            onChange={(event) => setAccount(event.target.value)}
            className={inputClassName}
          />
          <p className="text-xs text-slate-500">
            По аккаунту и паролю вы будете входить в профиль.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-email"
            className="text-sm font-medium text-slate-200"
          >
            Почта
          </label>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="student@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClassName}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="register-password"
            className="text-sm font-medium text-slate-200"
          >
            Пароль
          </label>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Минимум 8 символов"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClassName}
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
              Создаём аккаунт…
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Создать аккаунт
            </>
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-slate-400">
        Уже есть аккаунт?{" "}
        <Link
          href="/login"
          className="font-medium text-cyan-300 underline-offset-4 hover:underline"
        >
          Войти в профиль
        </Link>
      </p>
    </div>
  );
}
