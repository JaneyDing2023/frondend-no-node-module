import CustomerAccountDeleteModal from "@/components/Customer/Account/Delete/CustomerAccountDeleteModal";
import { render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";

vi.mock("@/app/api/CustomerAccountActions", () => ({
  deleteCustomerAccount: vi.fn(),
}));

describe("CustomerAccount", () => {
  it("renders modal-title", async () => {
    const { container } = render(
      <NextIntlClientProvider locale="en">
        <CustomerAccountDeleteModal />
      </NextIntlClientProvider>
    );
    expect(container).toHaveTextContent(
      "Delete Payment MethodSelect to delete your payment or cancel.Are you sure you want to delete ACH ending in 2233?This action cannot be undone."
    );
  });
});
