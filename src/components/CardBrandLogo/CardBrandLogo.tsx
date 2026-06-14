import { PaymentMethod } from "@/types/enums/PaymentMethod";
import AmericanExpress from "../images/AmericanExpress";
import Discover from "../images/Discover";
import Mastercard from "../images/Mastercard";
import JCB from "../images/JCB";
import Visa from "../images/Visa";
import UnknownCard from "../images/UnknownCard";
import ACH from "../images/ACH";

export default function CardBrandLogo({
  paymentMethod,
}: {
  paymentMethod: PaymentMethod;
}) {
  switch (paymentMethod) {
    case PaymentMethod.ACH:
      return <ACH />;
    case PaymentMethod.AmericanExpressCredit:
    case PaymentMethod.AmericanExpressDebit:
      return <AmericanExpress />;
    case PaymentMethod.DiscoverCredit:
    case PaymentMethod.DiscoverDebit:
      return <Discover />;
    case PaymentMethod.JCB:
      return <JCB />;
    case PaymentMethod.MastercardCredit:
    case PaymentMethod.MastercardDebit:
      return <Mastercard />;
    case PaymentMethod.VISACredit:
    case PaymentMethod.VisaDebit:
      return <Visa />;
    default:
      return <UnknownCard />;
  }
}
