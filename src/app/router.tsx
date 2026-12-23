import { createBrowserRouter } from "react-router";

import { GuestOnly, RequireAuth, Root, ShellIfSignedIn } from "@app/guards";
import {
  BotSignInPage,
  ConnectPage,
  GiftClaimPage,
  GiftPage,
  GuidePage,
  GuidesPage,
  InvitedPage,
  LegalPage,
  LinkBotPage,
  LoginCallbackPage,
  LoginPage,
  NotFoundPage,
  OpenInAppPage,
  PartnerPage,
  PaymentResultPage,
  PaymentsPage,
  PlanWizardPage,
  ProfilePage,
  PurchasePage,
  ReferralPage,
  ReviewSignInPage,
  SubscriptionPage,
  SupportPage,
  UnsubscribePage,
} from "@app/lazy-pages";
import { RouteErrorPage } from "@pages/route-error/RouteErrorPage";
import { AppShell } from "@widgets/app-shell/AppShell";

export const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: "/login",
        element: (
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        ),
      },
      { path: "/login/callback/:provider", element: <LoginCallbackPage /> },
      { path: "/login/bot", element: <BotSignInPage /> },
      {
        path: "/login/review",
        element: (
          <GuestOnly>
            <ReviewSignInPage />
          </GuestOnly>
        ),
      },
      {
        path: "/payment/result",
        element: (
          <RequireAuth>
            <PaymentResultPage />
          </RequireAuth>
        ),
      },
      {
        path: "/link/bot",
        element: (
          <RequireAuth>
            <LinkBotPage />
          </RequireAuth>
        ),
      },
      { path: "/unsubscribe", element: <UnsubscribePage /> },
      { path: "/connect/open", element: <OpenInAppPage /> },
      {
        path: "/legal",
        element: <ShellIfSignedIn />,
        children: [
          { index: true, element: <LegalPage /> },
          { path: ":kind", element: <LegalPage /> },
        ],
      },
      {
        element: (
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <SubscriptionPage /> },
          { path: "subscription/:id/connect", element: <ConnectPage /> },
          { path: "purchase", element: <PurchasePage /> },
          { path: "purchase/:planId", element: <PlanWizardPage /> },
          { path: "invite", element: <ReferralPage /> },
          { path: "invite/friends", element: <InvitedPage /> },
          { path: "partner", element: <PartnerPage /> },
          { path: "gift", element: <GiftPage /> },
          { path: "gift/:token", element: <GiftClaimPage /> },
          { path: "support", element: <SupportPage /> },
          { path: "guides", element: <GuidesPage /> },
          { path: "guides/:slug", element: <GuidePage /> },
          { path: "profile", element: <ProfilePage /> },
          { path: "profile/payments", element: <PaymentsPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
