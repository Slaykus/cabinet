import { useEffect, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { useCabinetSettingsQuery } from "@entities/shop/api";

/** Every "support" button's way in: the in-cabinet chat. available: the chat is always there in this
 *  build; open: navigate to it; dialog: nothing extra to render beside the button. */
export function useSupport(): { available: boolean; open: () => void; dialog: ReactNode } {
  const navigate = useNavigate();
  return {
    available: true,
    open: () => navigate("/support"),
    dialog: null,
  };
}

/** A push click opens the app on `?support=1`: send it to the chat and strip the param. Render inside the router. */
export function useSupportFromLink(): ReactNode {
  const [params, setParams] = useSearchParams();
  const settings = useCabinetSettingsQuery();
  const navigate = useNavigate();
  const asked = params.get("support") === "1";
  // the contacts come with the settings: wait for them, or the ask would be dropped
  const ready = asked && !settings.isPending;
  useEffect(() => {
    if (!ready) return;
    const next = new URLSearchParams(params);
    next.delete("support");
    setParams(next, { replace: true });
    navigate("/support");
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps -- once per ask
  return null;
}