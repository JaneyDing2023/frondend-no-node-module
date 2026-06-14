import SingleBillEntryContent from "@/components/Transaction/BillEntry/Single/SingleBillEntryContent";
import BillDataProvider from "@/providers/BillDataProvider";
import { waitForVegaReady } from "@globalpayments/vega-react/dist/testing";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("../../TransactionCustomerSelection", () => ({
  default: function TransactionCustomerSelection() {
    return <div>Mocked TransactionCustomerSelection</div>;
  },
}));

vi.mock(import("@/i18n/navigation"), async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
  };
});

describe("SingleBillEntryContent", () => {
  const setHeader = vi.fn();
  const setSubHeader = vi.fn();
  const setStep = vi.fn();
  const setAllComplete = vi.fn();
  const onCancel = vi.fn();
  const onDone = vi.fn();

  it("sets the correct header and subheader on mount", async () => {
    const result = render(
      <BillDataProvider>
        <SingleBillEntryContent
          step={0}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
          onCancel={onCancel}
          onDone={onDone}
        />
      </BillDataProvider>
    );

    await waitForVegaReady(result);

    await waitFor(() => {
      expect(setHeader).toHaveBeenCalledWith("New Bill");
      expect(setSubHeader).toHaveBeenCalledWith(
        "Setup a new bill to pay instantly."
      );
    });
  });

  it("renders TransactionBillEntry when step is 0", async () => {
    const result = render(
      <BillDataProvider>
        <SingleBillEntryContent
          step={0}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
          onCancel={onCancel}
          onDone={onDone}
        />
      </BillDataProvider>
    );

    await waitForVegaReady(result);
    expect(screen.getByText("Mocked TransactionBillEntry")).toBeInTheDocument();
  });

  it("renders TransactionCustomerSelection when step is 1 and no customer account data", async () => {
    const result = render(
      <BillDataProvider>
        <SingleBillEntryContent
          step={1}
          setStep={setStep}
          setAllComplete={setAllComplete}
          setHeader={setHeader}
          setSubHeader={setSubHeader}
          onCancel={onCancel}
          onDone={onDone}
        />
      </BillDataProvider>
    );

    await waitForVegaReady(result);
    expect(
      screen.getByText("Mocked TransactionCustomerSelection")
    ).toBeInTheDocument();
  });
});
