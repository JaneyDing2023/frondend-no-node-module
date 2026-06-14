import { PaymentMethod } from "@/types/enums/PaymentMethod";

export default function FriendlyPaymentMethod({
  paymentMethod,
}: {
  paymentMethod: PaymentMethod;
}) {
  switch (paymentMethod) {
    case PaymentMethod.VISACredit:
      return "VISA Credit";
    case PaymentMethod.MastercardCredit:
      return "Mastercard Credit";
    case PaymentMethod.DiscoverCredit:
      return "Discover Credit";
    case PaymentMethod.AmericanExpressCredit:
      return "American Express Credit";
    case PaymentMethod.JCB:
      return "JCB";
    case PaymentMethod.GSB:
      return "GSB";
    case PaymentMethod.ACH:
      return "ACH";
    case PaymentMethod.ECheck:
      return "ECheck";
    case PaymentMethod.Debit:
      return "Debit";
    case PaymentMethod.Cash:
      return "Cash";
    case PaymentMethod.VisaDebit:
      return "VISA Debit";
    case PaymentMethod.MastercardDebit:
      return "Mastercard Debit";
    case PaymentMethod.DiscoverDebit:
      return "Discover Debit";
    case PaymentMethod.AmericanExpressDebit:
      return "American Express Debit";
    case PaymentMethod.ACHCard:
      return "ACH Card";
    default:
      return "Unassigned";
  }
}
