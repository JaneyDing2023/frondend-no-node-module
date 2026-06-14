import RolePermissionCard from "@/components/Management/User/RolePermissionCard/RolePermissionCard";
import { Role } from "@/types/enums/Role";
import { render } from "@testing-library/react";

const component = () => <RolePermissionCard role={Role.Merchant} />;

describe("RolePermissionCard", () => {
  it("renders table", async () => {
    const { container } = render(component());

    expect(container).toHaveTextContent("Task");
  });
});
