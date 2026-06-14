import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import AchEntryForm from "@/components/AchEntryForm/AchEntryForm";

describe("AchEntryForm", () => {
  it("renders name on account input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Name on Account")).toBeDefined();
    expect(screen.getByShadowLabelText("Name on Account")).toHaveValue("");
  });

  it("renders correct value name on account input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount="Test Account"
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Name on Account")).toHaveValue(
      "Test Account"
    );
  });

  it("renders routing number input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Routing Number")).toBeDefined();
  });

  it("renders correct value routing number input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber="122000030"
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Routing Number")).toHaveValue(
      "XXXXX0030"
    );
  });

  it("renders account number input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Account Number")).toBeDefined();
  });

  it("renders correct value account number input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber="1357902468"
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Account Number")).toHaveValue(
      "XXXXXX2468"
    );
  });

  it("renders confirm account type input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowLabelText("Confirm Account Number")).toBeDefined();
  });

  it("renders isdefault checkbox input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={false}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector(`vega-checkbox[id="isDefault"]`)
    ).toBeDefined();
  });

  it("renders correct value isdefault checkbox input component", async () => {
    const result = render(
      <AchEntryForm
        accountNumber=""
        accountType=""
        isDefault={true}
        nameOnAccount=""
        routingNumber=""
        onlyAllowChecking={false}
        customerAccountUpdater={vi.fn()}
      />
    );

    await waitForVegaReady(result, 500);

    expect(
      result.container.querySelector(`vega-checkbox[id="isDefault"]`)
    ).toBeTruthy();
  });
});
