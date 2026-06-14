import { render } from "@testing-library/react";
import FailedModal from "@/components/Common/FailedModal";

describe("FailedModal", () => {
  it("renders modal", async () => {
    const headerPrimary = "Generic error header";
    const headerSecondary = "There has been an error processing your request";
    const subTitle = "An error has occurred";
    const subTitleMessageDetails = "This is an API error returned";
    const { container } = render(
      <FailedModal
        open={false}
        subTitleMessageDetails={subTitleMessageDetails}
        subTitle={subTitle}
        onTryAgain={vi.fn()}
        onBack={vi.fn()}
        headerPrimary={headerPrimary}
        headerSecondary={headerSecondary}
        iconAltText={subTitle}
        onCancel={vi.fn()}
      />
    );
    expect(container).toHaveTextContent(headerPrimary);
    expect(container).toHaveTextContent(headerSecondary);
    expect(container).toHaveTextContent(subTitle);
    expect(container).toHaveTextContent(subTitleMessageDetails);
  });
});
