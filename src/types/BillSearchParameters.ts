import { SearchType } from "./SearchType";

export interface BillSearchParameters {
  amountMax: string;
  amountMin: string;
  billType: string;
  dueDateMax: string;
  dueDateMin: string;
  id1: string;
  id2: string;
  id3: string;
  id4: string;
  lastName: string;
  includePaidBills: string;
  page: string;
  pageSize: string;
  searchTerm: string;
  searchType: SearchType;
}
