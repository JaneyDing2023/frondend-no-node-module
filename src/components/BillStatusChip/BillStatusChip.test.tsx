import BillStatusChip from "@/components/BillStatusChip/BillStatusChip";
import { BillStatus } from "@/types/Bill.types";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render } from "@testing-library/react";

describe("BillStatusChip", () => {
  it.each([
    [
      BillStatus.Unpaid,
      "Unpaid",
      "bg-accent6-tertiary",
      "Bill has the full amount left to pay.",
    ],
    [
      BillStatus.Paid,
      "Paid",
      "bg-accent1-secondary",
      "Bill has no amount left to pay.",
    ],
    [
      BillStatus.PartiallyPaid,
      "Partial",
      "bg-accent2-tertiary",
      "Bill has been paid in part, but has an amount left to pay.",
    ],
    [
      BillStatus.SplitPartial,
      "Split",
      "bg-accent2-tertiary",
      "Bill has been split, but has an amount left to pay.",
    ],
    [
      BillStatus.OverPaid,
      "Overpaid",
      "bg-accent3-secondary",
      "Bill has been paid more than the amount due and has extra credit.",
    ],
  ])(
    "renders correctly for status %s",
    async (status, expectedText, expectedBgColor, expectedTooltip) => {
      const result = render(<BillStatusChip status={status} />);

      await waitForVegaReady(result, 500);

      const chip = result.container.querySelector("vega-chip");
      const tooltip = result.container.querySelector("vega-tooltip");

      expect(chip).not.toBeNull();
      expect(tooltip).not.toBeNull();
      expect(chip?.getAttribute("text")).toBe(expectedText);
      expect(chip?.getAttribute("bg-color")).toBe(expectedBgColor);
      expect(chip?.getAttribute("text-color")).toBe("text-secondary");
      expect(chip?.getAttribute("size")).toBe("small");
      expect(tooltip?.getAttribute("text")).toBe(expectedTooltip);
    }
  );

  it("renders with fallback values when status is undefined", async () => {
    const result = render(<BillStatusChip />);

    await waitForVegaReady(result, 500);

    const chip = result.container.querySelector("vega-chip");
    const tooltip = result.container.querySelector("vega-tooltip");

    expect(chip?.getAttribute("text")).toBe("Unknown");
    expect(chip?.getAttribute("bg-color")).toBe("bg-chip");
    expect(tooltip?.getAttribute("text")).toBe("Unknown bill status.");
  });
});
