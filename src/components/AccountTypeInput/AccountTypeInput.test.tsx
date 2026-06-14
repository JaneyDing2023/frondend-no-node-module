import { render } from "@testing-library/react";
import AccountTypeInput from "@/components/AccountTypeInput/AccountTypeInput";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { screen, within } from "shadow-dom-testing-library";

describe("AccountTypeInput", () => {
  it("renders supplied label", async () => {
    const label = "ACH Account Types";

    const result = render(
      <AccountTypeInput label={label} onlyAllowChecking={true} />
    );

    await waitForVegaReady(result, 500);

    expect(screen.getByShadowText(label)).toBeDefined();
  });

  it("renders with supplied id attribute", async () => {
    const id = "myAccountType";

    const result = render(
      <AccountTypeInput id={id} onlyAllowChecking={true} />
    );

    await waitForVegaReady(result, 500);

    expect(result.container.querySelector(`#${id}`)).not.toBeNull();
  });

  it("renders with supplied default value", async () => {
    const label = "ACH Account Types";

    const result = render(
      <AccountTypeInput
        label={label}
        onlyAllowChecking={true}
        value="businessChecking"
      />
    );

    await waitForVegaReady(result, 500);

    expect(result.container.querySelector("vega-input-select")).toHaveValue(
      "businessChecking"
    );
  });

  it("renders only checking options when onlyAllowChecking is set", async () => {
    const id = "myAccountType";

    const result = render(
      <AccountTypeInput id={id} onlyAllowChecking={true} />
    );

    await waitForVegaReady(result, 500);
    const items = Array.from(
      within(screen.getByShadowRole("menu")).queryAllByShadowText(
        /Personal|Business/
      )
    );

    expect(items.every((x) => x.innerHTML.includes("Checking"))).toBeTruthy();
    expect(items.every((x) => x.innerHTML.includes("Savings"))).toBeFalsy();
  });

  it("renders checking and savings options when onlyAllowChecking is not set", async () => {
    const id = "myAccountType";

    const result = render(
      <AccountTypeInput id={id} onlyAllowChecking={false} />
    );

    await waitForVegaReady(result, 500);

    const items = Array.from(
      within(screen.getByShadowRole("menu")).queryAllByShadowText(
        /Personal|Business/
      )
    );

    expect(
      items.every(
        (x) =>
          x.innerHTML.includes("Checking") || x.innerHTML.includes("Savings")
      )
    ).toBeTruthy();
  });

  it("renders 4 dropdown options if onlyAllowChecking is not set", async () => {
    const id = "myAccountType";
    const result = render(
      <AccountTypeInput onlyAllowChecking={false} id={id} />
    );

    await waitForVegaReady(result, 500);

    const items = Array.from(
      within(screen.getByShadowRole("menu")).queryAllByShadowText(
        /Personal|Business/
      )
    );

    expect(items).toHaveLength(4);
  });

  it("renders 2 dropdown options if onlyAllowChecking is set", async () => {
    const id = "myAccountType";
    const result = render(
      <AccountTypeInput onlyAllowChecking={true} id={id} />
    );

    await waitForVegaReady(result, 500);

    const items = Array.from(
      within(screen.getByShadowRole("menu")).queryAllByShadowText(
        /Personal|Business/
      )
    );

    expect(items).toHaveLength(2);
  });
});
