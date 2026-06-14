import { Application } from "@/types/enums/Application";
import { useMemo } from "react";

export function useApplicationToNames(application?: Application) {
  return useMemo(() => {
    switch (application) {
      case Application.Admin:
        return "Admin";
      case Application.AssistPay:
        return "Assit Pay";
      case Application.BollettaDeviceService:
        return "Bolletta Device Service";
      case Application.BollettaTerminal:
        return "Bolletta Terminal";
      case Application.BollettaTerminalMOTO:
        return "Bolletta Terminal MOTO";
      case Application.Cashier:
        return "Cashier";
      case Application.CashierAdmin:
        return "Cashier Admin";
      case Application.ExternalAPI:
        return "External API";
      case Application.ExternalAPIMOTO:
        return "External API MOTO";
      case Application.ExternalAdmin:
        return "External Admin";
      case Application.ExternalBatch:
        return "External Batch";
      case Application.ExternalIVR:
        return "External IVR";
      case Application.ExternalPOS:
        return "External POS";
      case Application.ExternalPOSMOTO:
        return "External POS MOTO";
      case Application.ExternalQuickPay:
        return "External Quick Pay";
      case Application.ExternalQuickPayMOTO:
        return "External Quick Pay MOTO";
      case Application.ExternalWeb:
        return "External Web";
      case Application.FutureDatedPaymentService:
        return "Future Dated Payment Service";
      case Application.IVR:
        return "IVR";
      case Application.MegabyteWeb:
        return "Megabyte Web";
      case Application.MerchantOnboardingApi:
        return "Merchant Onboarding";
      case Application.MerchantView:
        return "Merchant View";
      case Application.MobileCashier:
        return "Mobile Cashier";
      case Application.MobileCashierMOTO:
        return "Mobile Cashier MOTO";
      case Application.MobilePOS:
        return "Mobile POS";
      case Application.MobilePOSMOTO:
        return "Mobile POS MOTO";
      case Application.PaymentPlanService:
        return "Payment Plan Service";
      case Application.QueueServices:
        return "Queue Services";
      case Application.QuickPay:
        return "Quick Pay";
      case Application.ScheduledPaymentService:
        return "Scheduled Payment Service";
      case Application.SecurePay:
        return "Secure Pay";
      case Application.SecurePayIVR:
        return "Secure Pay IVR";
      case Application.SecurePayMOTO:
        return "Secure Pay MOTO";
      case Application.SecurePayMOTOPlus:
        return "Secure Pay MOTO";
      case Application.SecurePayPOS:
        return "Secure Pay POS";
      case Application.SecurePayPlus:
        return "Secure Pay";
      case Application.Text2Pay:
        return "Text to Pay";
      case Application.TopazDeviceService:
        return "Topaz Device Service";
      case Application.Unassigned:
        return "Unassigned";
      case Application.VirtualTerminal:
        return "Virtual Terminal";
      case Application.VirtualTerminalAdmin:
        return "Virtual Terminal Admin";
      case Application.VirtualTerminalMOTO:
        return "Virtual Terminal MOTO";
      case Application.WebCart:
        return "Web Cart";
      case Application.WebCartPlus:
        return "Web Cart";
      case Application.WebConnect:
        return "Web Connect";
      case Application.WebPortal:
        return "Web Portal";
      case Application.WebPortalPlus:
        return "Web Payments";
      default:
        return "Unknown";
    }
  }, [application]);
}
