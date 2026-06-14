import { authClient } from "@/app/[locale]/auth/client";
import LoggedOutPage from "@/components/LoggedOut/LoggedOutPage";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { Mock, vi } from "vitest";

vi.mock("@/components/images/Loggedout", () => ({
  default: () => {
    return <></>;
  },
}));

vi.mock("@/app/api/ProfileActions", () => ({
  deleteProfile() {
    return Promise.resolve();
  },
}));

vi.mock("");

describe("LoggedOutPage", () => {
  it("renders We're logging you out.", async () => {
    (authClient.useSession as Mock).mockReturnValue({
      data: {
        session: {
          id: "session-id",
          userId: "user-id",
          expiresAt: new Date(Date.now() + 86400000),
        },
        user: {
          id: "user-id",
          email: "test@example.com",
          name: "Test User",
        },
      },
      isPending: false,
    });
    const result = render(
      <NextIntlClientProvider locale="en">
        <LoggedOutPage />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowText("We're logging you out.")).toBeDefined();
  });

  it("renders You're logged out.", async () => {
    (authClient.useSession as Mock).mockReturnValue({
      data: {
        session: undefined,
        user: undefined,
      },
      isPending: false,
    });
    const result = render(
      <NextIntlClientProvider locale="en">
        <LoggedOutPage />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result);

    expect(screen.getByShadowText("You're logged out.")).toBeDefined();
  });
});
