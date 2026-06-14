export interface IUserAssignedMerchants {
  merchantId: number;
  name: string;
}

export interface ILinkedUser {
  userName: string;
  role: string;
}

export interface IUser {
  userId: number;
  userGroupId: number;
  firstName: string;
  middleName: string;
  lastName: string;
  userName: string;
  email: string;
  emailConfirmed: boolean;
  role: string;
  isActive: boolean;
  isLockedOut: boolean;
  claims: string[];
  mfaPreferredFactor: string | null;
  b2cObjectId: string | null;
  assignedMerchants: IUserAssignedMerchants[];
  linkedUsers: ILinkedUser[];
  password: string;
  confirmPassword: string;
}

export type UserDetails = Omit<IUser, "assignedMerchants"> & {
  assignedMerchantNames: string[];
};

export type UserCreateEdit = Omit<IUser, "assignedMerchants"> & {
  assignedMerchantIds: string[];
};

export type UserResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      user: IUser;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type UserSearchResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      users: Pick<
        IUser,
        | "userId"
        | "firstName"
        | "lastName"
        | "email"
        | "role"
        | "isActive"
        | "userName"
      >[];
      totalCount: number;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type CreateUserResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      userId: number;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export interface AdvancedSearchCriteria {
  firstName: string;
  lastName: string;
  role: string;
}
