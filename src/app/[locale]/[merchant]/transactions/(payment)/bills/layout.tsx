import ContentPage from "@/components/Common/ContentPage/ContentPage";
import PageHeader from "@/components/Common/PageHeader";

export default async function TransactionBillsPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ContentPage
      header="Manage Bills"
      subHeader="Find and manage outstanding bills within the system."
    >
      <PageHeader
        textPrimary="Bills to be Paid"
        textSecondary="View, manage, and pay the bills in your cart."
        variant="font-h5"
      />
      {children}
    </ContentPage>
  );
}
