"use client";

import { getCustomer, getCustomers } from "@/app/api/CustomerActions";
import { ICustomerSearchDetail } from "@/types/CustomerResponse";
import { ICustomer } from "@/types/ICustomer";
import { MerchantRoute } from "@/types/routes/MerchantRoute";
import { VegaNotify } from "@globalpayments/vega";
import {
  VegaDropdown,
  VegaDropdownItem,
  VegaFlex,
  VegaFont,
  VegaInput,
} from "@globalpayments/vega-react";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

export default function CustomerSelector({
  customer,
  isRequired,
  updateSelectedCustomer,
}: {
  customer: ICustomer | null;
  isRequired?: boolean;
  updateSelectedCustomer: (customer: ICustomer | null) => void;
}) {
  const [selectedCustomerName, setSelectedCustomerName] = useState<string>(
    () => (customer ? `${customer.lastName}, ${customer.firstName}` : "")
  );
  const [possibleCustomers, setPossibleCustomers] = useState<
    ICustomerSearchDetail[]
  >([]);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const params = useParams<MerchantRoute>();

  const customerSearchDropdownRef = useRef<HTMLVegaDropdownElement>(null);

  const notify = (title: string, message: string) => {
    VegaNotify.open({
      title,
      duration: 0,
      message,
      type: "error",
    });
  };

  const setSelectedCustomerDetails = async (e: CustomEvent<string>) => {
    const customerDetail = await getCustomer(
      params.merchant as string,
      e.detail
    );

    if (customerDetail.isSuccessful) {
      updateSelectedCustomer(customerDetail.customer);
      setSelectedCustomerName(
        `${customerDetail.customer?.lastName}, ${customerDetail.customer?.firstName}`
      );
    } else {
      updateSelectedCustomer(null);
      setSelectedCustomerName("");
    }
  };

  const search = async (search: string) => {
    setIsSearching(true);
    const customers = await getCustomers(
      search,
      "10",
      "0",
      params.merchant as string
    );
    if (customers.isSuccessful) {
      setPossibleCustomers(customers.items);
    } else {
      notify(
        "Error searching customers",
        customers.message ||
          "There was an error searching for customers, please try again."
      );
    }
    setIsSearching(false);
    setTimeout(() => {
      if (customerSearchDropdownRef.current) {
        customerSearchDropdownRef.current.show();
      }
    }, 100);
  };

  const searchCustomers = useDebouncedCallback((searchCriteria: string) => {
    setSelectedCustomerName(searchCriteria);

    if (searchCriteria !== `${customer?.lastName}, ${customer?.firstName}`) {
      updateSelectedCustomer(null);

      if (searchCriteria.length > 2) {
        search(searchCriteria);
      } else if (searchCriteria.length === 0) {
        setPossibleCustomers([]);
      }
    }
  }, 300);

  return (
    <VegaDropdown
      trigger="click"
      matchTargetWidth={true}
      onVegaDropdownClick={setSelectedCustomerDetails}
      isLoading={isSearching}
      ref={customerSearchDropdownRef}
    >
      <VegaInput
        id="customerSearchInput"
        data-vega-form="customerSearchInput"
        slot="dropdown-content"
        onVegaChange={(e) => {
          searchCustomers(e.detail);
        }}
        value={selectedCustomerName}
        required={isRequired}
        placeholder="Search by Name, Email, or ID"
      ></VegaInput>
      <div slot="items">
        {possibleCustomers.map((item) => {
          return (
            <VegaDropdownItem key={item.id} itemKey={item.id.toString()}>
              <VegaFlex justifyContent="space-between">
                <VegaFont>
                  {item.lastName}, {item.firstName}
                </VegaFont>
                <VegaFont>{item.phoneNumber || item.emailAddress}</VegaFont>
              </VegaFlex>
            </VegaDropdownItem>
          );
        })}
      </div>
    </VegaDropdown>
  );
}
