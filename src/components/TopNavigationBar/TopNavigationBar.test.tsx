import { authClient } from "@/app/[locale]/auth/client";
import TopNavigationBar from "@/components/TopNavigationBar/TopNavigationBar";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { screen } from "shadow-dom-testing-library";
import { Mock } from "vitest";

vi.mock("@/components/TopNavigationBar/MerchantSelector", () => ({
  default: function MerchantSelector() {
    return <></>;
  },
}));

vi.mock("@/components/TopNavigationBar/UserGuideModal", () => ({
  default: function UserGuideModal() {
    return <></>;
  },
}));

vi.mock("next/script", () => ({
  default: function Script() {
    return <></>;
  },
}));

vi.mock("@/app/api/UserActions", () => ({
  linkExistingProfile: vi.fn(),
}));

describe("TopNavigationBar", () => {
  it("renders username", async () => {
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
          name: "Tester Test",
        },
      },
      isPending: false,
    });

    const result = render(
      <NextIntlClientProvider locale="en">
        <TopNavigationBar
          isNavOpen={true}
          navToggle={vi.fn()}
          signOutUrl=""
          environment={""}
        />
      </NextIntlClientProvider>
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText("Tester Test")).toBeDefined();
  });
});
