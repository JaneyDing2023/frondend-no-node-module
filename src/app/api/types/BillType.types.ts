import { IConfigurationServiceResponseBase } from "../merchantConfigurations/IConfigurationServiceResponseBase";

interface IdentifierBase {
  label: string;
  isRequired: boolean;
  isDropdown: boolean;
}

interface IBaseMerchantBillTypeResponse {
  isSuccess: boolean;
  statusCode: string;
  hasMessage: boolean;
  returnMessages: string[];
}

interface IOptionalAmount {
  isRequired: boolean;
  label: string;
}

interface IObligor {
  firstNameIsRequired: boolean;
  middleNameIsRequired: boolean;
  lastNameIsRequired: boolean;
  addressIsRequired: boolean;
  cityIsRequired: boolean;
  stateIsRequired: boolean;
  countryIsRequired: boolean;
  postalCodeIsRequired: boolean;
  phoneIsRequired: boolean;
  emailIsRequired: boolean;
  replacementText: string;
}

interface IMerchantBillTypeVersionBase {
  billTypeVersionId: number;
  paymentPlanEligible: boolean;
  notificationEligible: boolean;
  autoPayEligible: boolean;
  paymentsDisabled: boolean;
}

interface IMerchantBillTypePaymentsDisabledBase {
  billTypeVersionLanguageId: number;
  language: string;
  message: string;
}

export interface ICreateResponse extends IConfigurationServiceResponseBase {
  id: number;
}

export interface IAmountIdentifier extends IdentifierBase {
  dropdownList: string;
}

export interface IIdentifier extends IdentifierBase {
  regex: string;
  selectionList: string;
  searchable: boolean;
  mustMatchSearchTerm: boolean;
  requiredForSearch: boolean;
  allowForBillRegistration: boolean;
  isSearchOnly: boolean;
}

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

export interface IMerchantBillTypeVersionLanguage
  extends IMerchantBillTypePaymentsDisabledBase {
  billDetailTemplateId: number | null;
  obligorReplacementText: string;
  colorCode: string;
  amountLabel: string;
  identifier1Label: string;
  identifier2Label: string;
  identifier3Label: string;
  identifier4Label: string;
  optionalAmount1Label: string | null;
  optionalAmount2Label: string | null;
  optionalAmount3Label: string | null;
  optionalAmount4Label: string | null;
  optionalAmount5Label: string | null;
  optionalAmount6Label: string | null;
  optionalAmount7Label: string | null;
  optionalAmount8Label: string | null;
  optionalAmount9Label: string | null;
}

/**
 * Represents the slimmed-down version of the full bill type details returned by the 'list' API.
 */
export interface IMerchantBillTypeBase {
  billTypeId: number;
  name: string;
  transactionTypeId: string;
  isDefaultBillTypeForMerchant: boolean;
  isActive: boolean;
  billTypeVersion: IMerchantBillTypeVersionBase;
}

/**
 * Represents the full details of a bill type, including its version, returned by the 'get' API.
 */
export interface IMerchantBillType
  extends Omit<IMerchantBillTypeBase, "billTypeVersion"> {
  language: string;
  description: string;
  imageFileContent: string;
  billTypeVersion: IMerchantBillTypeVersion;
}

/**
 * Represents the response for multiple bill types. This is a slimmed-down version of the full bill type details.
 */
export interface IGetMerchantBillTypesResponse
  extends IBaseMerchantBillTypeResponse {
  billTypes: IMerchantBillTypeBase[];
}

/**
 * Represents the response for a single bill type.
 */
export interface IGetMerchantBillTypeResponse
  extends IBaseMerchantBillTypeResponse {
  billType: IMerchantBillType;
}

/**
 * Represents the response for multiple bill type versions. This is a slimmed-down version of the full bill type version details.
 */
export interface IGetBillTypePaymentsDisabledMessagesResponse
  extends IBaseMerchantBillTypeResponse {
  billTypeId: number;
  billTypeName: string;
  paymentsDisabled: boolean;
  paymentsDisabledMessages: IMerchantBillTypePaymentsDisabledBase[];
}

/**
 * Represents the response for bill types eligible for payment plans. This is a slimmed-down version of the full bill type details.
 */
export interface IGetMerchantPaymentPlanBillTypesResponse
  extends IBaseMerchantBillTypeResponse {
  billTypes: Pick<
    IMerchantBillType,
    | "billTypeId"
    | "name"
    | "isActive"
    | "isDefaultBillTypeForMerchant"
    | "transactionTypeId"
    | "billTypeVersion"
  >[];
}
