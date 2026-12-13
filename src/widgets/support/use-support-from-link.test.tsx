import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, useLocation } from "react-router";
import { expect, it, vi } from "vitest";

import { useSupportFromLink } from "./use-support";

const settings = vi.hoisted(() => ({ pending: false }));
vi.mock("@entities/shop/api", () => ({
  useCabinetSettingsQuery: () => ({ isPending: settings.pending }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Page() {
  useSupportFromLink();
  const { pathname, search } = useLocation();
  return <b id="loc">{pathname + search}</b>;
}

async function visit(url: string) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  await act(async () =>
    root.render(
      <MemoryRouter initialEntries={[url]}>
        <Page />
      </MemoryRouter>,
    ),
  );
  return { container, done: () => act(() => root.unmount()) };
}

it("?support=1 goes to the chat and strips the param", async () => {
  const { container, done } = await visit("/subscription?support=1&a=2");
  expect(container.querySelector("#loc")!.textContent).toBe("/support?a=2");
  done();
});

it("without the param nothing navigates", async () => {
  const { container, done } = await visit("/");
  expect(container.querySelector("#loc")!.textContent).toBe("/");
  done();
});