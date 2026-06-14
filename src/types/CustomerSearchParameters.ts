import { SearchType } from "./SearchType";

export interface CustomerSearchParameters {
  emailAddress: string;
  firstName: string;
  lastName: string;
  page: string;
  pageSize: string;
  searchTerm: string;
  searchType: SearchType;
}
