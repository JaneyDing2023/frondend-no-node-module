import { ICustomer } from "./ICustomer";
import { ICpcData } from "./IUpdateCpcDataRequest";

export enum BillStatus {
  Unpaid = 1,
  Paid = 2,
  SplitPartial = 3,
  PartiallyPaid = 4,
  OverPaid = 5,
}

export interface IBill extends ICpcData {
  amount: string;
  amountLabel?: string;
  billId?: number;
  billStatus?: BillStatus;
  billType: string;
  billTypeId?: string;
  customAmount?: string;
  dueDate: string;
  id?: string;
  id1: string;
  id2?: string;
  id3?: string;
  id4?: string;
  id1IsSearchOnly: boolean;
  id2IsSearchOnly: boolean;
  id3IsSearchOnly: boolean;
  id4IsSearchOnly: boolean;
  identifier1Label?: string;
  identifier2Label?: string;
  identifier3Label?: string;
  identifier4Label?: string;
  merchantCustomerId?: string;
  netAmountPaid?: number;
  paidInFullDate?: string;
  requiredAmount?: string;
  obligorFullName?: string;
}

export interface IMerchantBill extends IBill {
  customer: ICustomer | null;
}

export interface IMutateBillDto {
  billId?: number;
  merchantCustomerId?: string;
  billTypeId: string;
  billStatus?: BillStatus;
  id1: string;
  id2?: string;
  id3?: string;
  id4?: string;
  requiredAmount?: string;
  isActive?: boolean;
  billPresentmentId?: number;
  dueDateUtc?: string | null;
  obligorFirstName?: string;
  obligorMiddleName?: string;
  obligorLastName?: string;
  obligorAddress?: string;
  obligorCity?: string;
  obligorState?: string;
  obligorCountry?: string;
  obligorPostalCode?: string;
  emailAddress?: string;
  areaCode?: string;
  phoneNumber?: string;
  phoneNumberRegionCode?: string;
  netAmountPaid?: string;
  billIsPayable?: string;
  optionalAmount1?: string;
  optionalAmount1IsPayable?: boolean;
  optionalAmount2?: string;
  optionalAmount2IsPayable?: boolean;
  optionalAmount3?: string;
  optionalAmount3IsPayable?: boolean;
  optionalAmount4?: string;
  optionalAmount4IsPayable?: boolean;
  optionalAmount5?: string;
  optionalAmount5IsPayable?: boolean;
  optionalAmount6?: string;
  optionalAmount6IsPayable?: boolean;
  optionalAmount7?: string;
  optionalAmount7IsPayable?: boolean;
  optionalAmount8?: string;
  optionalAmount8IsPayable?: boolean;
  optionalAmount9?: string;
  optionalAmount9IsPayable?: boolean;
  dataElement1?: string;
  dataElement1IsVisible?: boolean;
  dataElement2?: string;
  dataElement2IsVisible?: boolean;
  dataElement3?: string;
  dataElement3IsVisible?: boolean;
  dataElement4?: string;
  dataElement4IsVisible?: boolean;
  dataElement5?: string;
  dataElement5IsVisible?: boolean;
  dataElement6?: string;
  dataElement6IsVisible?: boolean;
  dataElement7?: string;
  dataElement7IsVisible?: boolean;
  dataElement8?: string;
  dataElement8IsVisible?: boolean;
  dataElement9?: string;
  dataElement9IsVisible?: boolean;
  purchaseOrder?: string;
  isTaxExempt?: boolean;
  taxAmount?: number;
}
