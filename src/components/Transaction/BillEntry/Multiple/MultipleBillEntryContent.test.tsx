import MultipleBillEntryContent from "@/components/Transaction/BillEntry/Multiple/MultipleBillEntryContent";
import BillDataProvider from "@/providers/BillDataProvider";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { act, render } from "@testing-library/react";
import { screen } from "shadow-dom-testing-library";
import { MockedFunction } from "vitest";

describe("MultipleBillEntryContent", () => {
  const renderWithProvider = (
    onCancel: MockedFunction<VoidFunction>,
    onDone: MockedFunction<VoidFunction>
  ) =>
    render(
      <BillDataProvider>
        <MultipleBillEntryContent onCancel={onCancel} onDone={onDone} />
      </BillDataProvider>
    );

  it("renders the header with correct text", async () => {
    await act(async () => {
      const result = renderWithProvider(vi.fn(), vi.fn());

      await waitForVegaReady(result);
    });

    expect(screen.getByShadowText("New Bill")).toBeInTheDocument();
    expect(
      screen.getByShadowText("Setup a new bill to pay instantly.")
    ).toBeInTheDocument();
  });

  it("renders the footer with Cancel and Add Bill buttons when not loading", async () => {
    await act(async () => {
      const result = renderWithProvider(vi.fn(), vi.fn());
      await waitForVegaReady(result);
    });

    expect(screen.getByShadowText("Cancel")).toBeInTheDocument();
    expect(screen.getByShadowText("Add Bill")).toBeInTheDocument();
  });
});
