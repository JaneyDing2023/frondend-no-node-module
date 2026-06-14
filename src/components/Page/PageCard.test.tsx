import PageCard from "@/components/Page/PageCard";
import { render } from "@testing-library/react";

const testHeader = "Page Header";
const testSubHeader = "Page Subheader";
const component = () => (
  <PageCard header={testHeader} subHeader={testSubHeader}>
    <></>
  </PageCard>
);

describe("PageCard", () => {
  it("renders header", async () => {
    const { container } = render(component());

    expect(container).toHaveTextContent(testHeader);
  });

  it("renders subheader", async () => {
    const { container } = render(component());

    expect(container).toHaveTextContent(testSubHeader);
  });
});
