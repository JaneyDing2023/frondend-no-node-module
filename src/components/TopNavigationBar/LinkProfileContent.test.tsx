import { authClient } from "@/app/[locale]/auth/client";
import LinkProfileContent from "@/components/TopNavigationBar/LinkProfileContent";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { Mock } from "vitest";

describe("LinkProfileContent", () => {
  it("renders inputs", async () => {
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
      baseUrl: "http://localhost/vtplus/api/auth",
      isPending: false,
    });

    vi.mock("@/app/api/UserActions", () => ({
      linkExistingProfile: vi.fn(),
    }));

    const result = render(
      <LinkProfileContent
        step={0}
        setShowCloseButton={() => vi.fn()}
        setStep={() => vi.fn()}
        setAllComplete={() => vi.fn()}
        setHeader={() => vi.fn()}
        setSubHeader={() => vi.fn()}
        onCancel={() => vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Username")).toBeDefined();
    expect(screen.getByShadowLabelText("Password")).toBeDefined();
  });
});
