import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";

import { useShownLegalLocale } from "@entities/legal/api";
import { authApi, completeLogin } from "@features/auth/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { FormError } from "@shared/ui/FormError";
import { Input } from "@shared/ui/Input";

type Step = "signin" | "forgot" | "reset";

export function PasswordLogin() {
  const { t } = useTranslation();
  const legal = useShownLegalLocale();
  const [step, setStep] = useState<Step>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const signin = useMutation({
    mutationFn: () => authApi.password(email.trim(), password, legal),
    onSuccess: completeLogin,
  });
  const forgot = useMutation({
    mutationFn: () => authApi.passwordForgot(email.trim()),
    onSuccess: () => setStep("reset"),
  });
  const reset = useMutation({
    mutationFn: () => authApi.passwordReset(email.trim(), code.trim(), newPassword),
    onSuccess: () => {
      setStep("signin");
      setPassword("");
      setCode("");
      setNewPassword("");
    },
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (step === "signin") signin.mutate();
    else if (step === "forgot") forgot.mutate();
    else reset.mutate();
  };

  const pending = signin.isPending || forgot.isPending || reset.isPending;
  const error = signin.error ?? forgot.error ?? reset.error;

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2">
      <Input
        type="email"
        required
        autoComplete="email"
        placeholder={t("auth.emailPlaceholder")}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full"
      />
      {step === "signin" && (
        <Input
          type="password"
          required
          autoComplete="current-password"
          placeholder={t("auth.passwordPlaceholder")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full"
        />
      )}
      {step === "reset" && (
        <>
          <Input
            required
            inputMode="numeric"
            placeholder={t("auth.resetCodePlaceholder")}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full"
          />
          <Input
            type="password"
            required
            autoComplete="new-password"
            placeholder={t("auth.newPasswordPlaceholder")}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full"
          />
        </>
      )}
      <Button type="submit" variant="glassAccent" className="w-full" disabled={pending}>
        {step === "signin"
          ? t("auth.passwordSignIn")
          : step === "forgot"
            ? t("auth.sendResetCode")
            : t("auth.resetPassword")}
      </Button>
      {step === "signin" && (
        <button
          type="button"
          className="text-sm text-muted-foreground underline-offset-2 hover:underline"
          onClick={() => setStep("forgot")}
        >
          {t("auth.forgotPassword")}
        </button>
      )}
      {step !== "signin" && (
        <button
          type="button"
          className="text-sm text-muted-foreground underline-offset-2 hover:underline"
          onClick={() => setStep("signin")}
        >
          {t("auth.backToSignIn")}
        </button>
      )}
      {error && <FormError>{getErrorMessage(error, t("errors.generic"))}</FormError>}
    </form>
  );
}