import { BooleanString } from "../BooleanString";

export interface IUpdateMerchantRequiredPayorFieldConfiguration {
  firstNameIsRequired: BooleanString;
  middleNameIsRequired: BooleanString;
  lastNameIsRequired: BooleanString;
  addressIsRequired: BooleanString;
  cityIsRequired: BooleanString;
  stateIsRequired: BooleanString;
  zipIsRequired: BooleanString;
  phoneNumberIsRequired: BooleanString;
  emailIsRequired: BooleanString;
  mobilePhoneNumberIsRequired: BooleanString;
  businessNameIsRequired: BooleanString;
  businessNameIsVisible: BooleanString;
}
