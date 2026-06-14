export interface StandardSearchCriteria {
  search: string;
}

export interface AdvancedSearchCriteria {
  transactionId: string;
  billType: string;
  id1: string;
  id2: string;
  id3: string;
  id4: string;
  lastName: string;
  maskedAccountNumber: string;
  amount: string[];
  transactionDate: string;
}
