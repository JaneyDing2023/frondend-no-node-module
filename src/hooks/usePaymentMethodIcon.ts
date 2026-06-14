import { PaymentMethod } from "@/types/enums/PaymentMethod";

export function usePaymentMethodIcon(a: PaymentMethod) {
  switch (a) {
    case PaymentMethod.Unassigned:
    case PaymentMethod.VISACredit:
    case PaymentMethod.VisaDebit:
      return "fa-brands fa-cc-visa";
    case PaymentMethod.MastercardCredit:
    case PaymentMethod.MastercardDebit:
      return "fa-brands fa-cc-mastercard";
    case PaymentMethod.DiscoverCredit:
    case PaymentMethod.DiscoverDebit:
      return "fa-brands fa-cc-discover";
    case PaymentMethod.AmericanExpressDebit:
    case PaymentMethod.AmericanExpressCredit:
      return "fa-brands fa-cc-amex";
    case PaymentMethod.JCB:
      return "fa-brands fa-cc-jcb";
    case PaymentMethod.GSB:
    case PaymentMethod.Debit:
      return "fa-brands fa-credit-card";
    case PaymentMethod.Cash:
      return "fa-brands fa-money-bill";
    case PaymentMethod.ECheck:
    case PaymentMethod.ACH:
    case PaymentMethod.ACHCard:
      return "far fa-university";
  }
}
