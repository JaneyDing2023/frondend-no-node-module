import { ClaimType } from "@/types/enums/ClaimType";
import { Role } from "@/types/enums/Role";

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

export interface IUser {
  userId: number;
  firstName: string;
  middleName: string;
  lastName: string;
  userName: string;
  role: Role;
  merchant?: string;
  profiles: IProfile[];
  email: string;
  claims: ClaimType[];
  userGroupId: number;
}

export interface IUserIdentifier {
  userId?: string;
  userName?: string;
}

export interface IUserServiceResponseBase {
  returnMessages: IReturnMessage[];
  hasMessage: boolean;
  isSuccess: boolean;
  statusCode: string;
}

export interface IUserAssignedMerchants {
  merchantId: number;
  name: string;
}

export interface ILinkedUser {
  userName: string;
  role: string;
}

export interface IReturnMessage {
  messageText: string;
  messageType: string;
}

export interface IUserResponseUser {
  userId: number;
  firstName: string;
  middleName: string;
  lastName: string;
  userName: string;
  email: string;
  role: string;
  isActive: boolean;
  claims: string[];
  userGroupId: number;
  emailConfirmed: boolean;
  isLockedOut: boolean;
  mfaPreferredFactor: string | null;
  b2cObjectId: string | null;
  assignedMerchants: IUserAssignedMerchants[];
  linkedUsers: ILinkedUser[];
}

export interface IUserResponse extends IUserServiceResponseBase {
  user: IUserResponseUser;
}

export interface IUserSearchResponse extends IUserServiceResponseBase {
  users: IUserResponseUser[];
  totalCount: number;
}
