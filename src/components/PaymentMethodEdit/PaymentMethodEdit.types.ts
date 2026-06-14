export interface IPaymentMethodEditForm {
  isDefault: boolean;
}

export interface IPaymentMethodCardEditForm extends IPaymentMethodEditForm {
  expirationDate: string;
}
