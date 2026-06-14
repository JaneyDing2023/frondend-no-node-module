import { IUserIdentifier } from "@/app/api/types/User.types";
import { Application } from "./enums/Application";

export interface LinkUserRequest {
  globalTransactionId: string;
  application: Application;
  mainUser: IUserIdentifier;
  userToLink: IUserIdentifier;
  password: string;
}
