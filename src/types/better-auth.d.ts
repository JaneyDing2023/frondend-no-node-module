import { IProfile } from "./IProfile";
import { Role } from "./enums/Role";

declare module "better-auth/types" {
  export interface MerchantInfo {
    id: string;
    name: string;
    friendlyName: string;
  }

  export interface Session {
    accessToken: string;
    error?: string;
    user?: {
      providerAccountId: string;
      merchant?: string;
      profiles: IProfile[];
      userId: number;
      userName: string;
      role: Role;
    };
  }

  export interface Account {
    id_token_expires_in: number;
  }
}
