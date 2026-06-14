import { IAmountIdentifier } from "./IAmountIdentifier";
import { IIdentifier } from "./IIdentifier";
import { IMerchantBillTypeVersionBase } from "./IMerchantBillTypeVersionBase";
import { IObligor } from "./IObligor";
import { IOptionalAmount } from "./IOptionalAmount";

export interface IMerchantBillTypeVersion extends IMerchantBillTypeVersionBase {
  billDetailTemplate: number | null;
  obligorReplacementText: string;
  transactionType: string;
  paymentPlanEligible: boolean;
  notificationEligible: boolean;
  autoPayEligible: boolean;
  paymentsDisabled: boolean;
  colorCode: string;
  amount?: IAmountIdentifier;
  identifier1?: IIdentifier;
  identifier2?: IIdentifier;
  identifier3?: IIdentifier;
  identifier4?: IIdentifier;
  optionalAmount1: IOptionalAmount;
  optionalAmount2: IOptionalAmount;
  optionalAmount3: IOptionalAmount;
  optionalAmount4: IOptionalAmount;
  optionalAmount5: IOptionalAmount;
  optionalAmount6: IOptionalAmount;
  optionalAmount7: IOptionalAmount;
  optionalAmount8: IOptionalAmount;
  optionalAmount9: IOptionalAmount;
  obligor: IObligor;
}
