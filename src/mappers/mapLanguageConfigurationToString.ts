import { IMerchantMaintenanceMessageConfiguration } from "@/types/configurations/IMerchantMaintenanceMessageConfiguration";

export default function mapLanguageConfigurations(
  config: IMerchantMaintenanceMessageConfiguration
): string[] {
  const enabledLanguages: string[] = ["English"];

  if (config.allowArmenianInWebApplications) enabledLanguages.push("Armenian");
  if (config.allowChineseInWebApplications) enabledLanguages.push("Chinese");
  if (config.allowKoreanInWebApplications) enabledLanguages.push("Korean");
  if (config.allowSpanishInWebApplications) enabledLanguages.push("Spanish");
  if (config.allowVietnameseInWebApplications)
    enabledLanguages.push("Vietnamese");

  return enabledLanguages;
}
