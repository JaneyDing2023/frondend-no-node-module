import { render } from "@testing-library/react";
import ProcessingModal from "./ProcessingModal";

describe("ScheduledProcessingModal", () => {
  it("renders modal", async () => {
    const { container } = render(<ProcessingModal open={false} />);
    expect(container).toHaveTextContent("Scheduling payment...");
    expect(container).toHaveTextContent("Future Dated Payment");
  });
});
