import { ClaimType } from "./enums/ClaimType";
import { Role } from "./enums/Role";

export interface IProfile {
  userName: string;
  firstName: string;
  lastName: string;
  userId: number;
  role: Role;
  merchant?: string;
  claims: ClaimType[];
  userGroupId: number;
}
