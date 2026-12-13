import { useMutation } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";

import { authApi } from "@features/auth/api";
import { getErrorMessage } from "@shared/api/http";
import { Button } from "@shared/ui/Button";
import { FormError } from "@shared/ui/FormError";
import { Input } from "@shared/ui/Input";
import { Modal, DialogFooter } from "@shared/ui/Modal";
import { SuccessMessage } from "@shared/ui/SuccessCheck";

export function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [done, setDone] = useState(false);

  const change = useMutation({
    mutationFn: () => authApi.passwordChange(current, next),
    onSuccess: () => setDone(true),
  });

  const close = () => {
    setCurrent("");
    setNext("");
    setDone(false);
    change.reset();
    onClose();
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!change.isPending) change.mutate();
  };

  return (
    <Modal narrow cards icon={KeyRound} open={open} onClose={close} title={t("profile.changePassword")}>
      {done ? (
        <>
          <SuccessMessage>{t("profile.passwordChanged")}</SuccessMessage>
          <Button variant="glass" size="lg" className="mt-6 w-full" onClick={close}>
            {t("common.close")}
          </Button>
        </>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <Input
            type="password"
            required
            autoComplete="current-password"
            placeholder={t("profile.currentPassword")}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className="w-full"
          />
          <Input
            type="password"
            required
            autoComplete="new-password"
            placeholder={t("auth.newPasswordPlaceholder")}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className="w-full"
          />
          {change.isError && <FormError>{getErrorMessage(change.error, t("errors.generic"))}</FormError>}
          <DialogFooter>
            <Button variant="glass" onClick={close}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="glassAccent" disabled={change.isPending}>
              {t("profile.changePassword")}
            </Button>
          </DialogFooter>
        </form>
      )}
    </Modal>
  );
}