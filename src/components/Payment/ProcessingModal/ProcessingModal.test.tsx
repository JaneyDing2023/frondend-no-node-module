import { render } from "@testing-library/react";
import ProcessingModal from "./ProcessingModal";

describe("ProcessingModal", () => {
  it("renders modal", async () => {
    const { container } = render(<ProcessingModal open={false} />);
    expect(container).toHaveTextContent("Payment Processing...");
    expect(container).toHaveTextContent("Payment Status");
  });
});
