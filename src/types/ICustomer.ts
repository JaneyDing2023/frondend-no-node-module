import { IName } from "./IName";
import { IContact } from "./IContact";
import { IAddress } from "./IAddress";

export interface ICustomer extends IAddress, Omit<IName, "business">, IContact {
  customerId: number;
  mobilePhone: string;
  mobilePhoneCountry: string;
  preferredContactMethod: string;
  merchantCustomerId: string;
  createDateUTC: Date;
}
