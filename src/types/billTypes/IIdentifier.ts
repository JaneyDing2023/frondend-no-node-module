import { IdentifierBase } from "./IdentifierBase";

export interface IIdentifier extends IdentifierBase {
  regex: string;
  selectionList: string;
  searchable: boolean;
  mustMatchSearchTerm: boolean;
  requiredForSearch: boolean;
  allowForBillRegistration: boolean;
  isSearchOnly: boolean;
}
