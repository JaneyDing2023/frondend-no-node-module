import { IBaseResponse } from "./IBaseResponse";
import { ICustomer } from "./ICustomer";

export interface ICustomerSearchDetail {
  emailAddress: string;
  firstName: string;
  id: number;
  lastName: string;
  merchantCustomerId: string;
  phoneNumber: string;
  zip: string;
}

export interface ICreateCustomerResponse extends IBaseResponse {
  customerId?: number;
}

export type GetCustomerResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      customer: ICustomer;
      isSuccessful: TSuccess;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };

export type CustomerSearchResponse<TSuccess = boolean> = TSuccess extends true
  ? {
      isSuccessful: TSuccess;
      items: ICustomerSearchDetail[];
      totalCount: number;
    }
  : {
      isSuccessful: TSuccess;
      message: string;
    };
