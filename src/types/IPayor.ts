import { IAddress } from "./IAddress";
import { IContact } from "./IContact";
import { IName } from "./IName";

export interface IPayor extends IName, IContact, IAddress {}
