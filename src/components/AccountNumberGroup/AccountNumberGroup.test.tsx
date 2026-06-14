import AccountNumberGroup from "@/components/AccountNumberGroup/AccountNumberGroup";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";

describe("AccountNumberGroup", () => {
  it("renders input fields", async () => {
    const result = render(
      <AccountNumberGroup accountType="personalChecking" />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByShadowLabelText("Account Number")).toBeInTheDocument();
    expect(
      screen.getByShadowLabelText("Confirm Account Number")
    ).toBeInTheDocument();
  });

  it("renders default value for input fields", async () => {
    const result = render(
      <AccountNumberGroup
        accountType="personalChecking"
        accountNumber="123456789"
      />
    );

    await waitForVegaReady(result, 1000);

    expect(screen.getByShadowLabelText("Account Number")).toHaveValue(
      "XXXXX6789"
    );
    expect(screen.getByShadowLabelText("Confirm Account Number")).toHaveValue(
      ""
    );
  });
});
