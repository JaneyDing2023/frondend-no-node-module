import { CustomerRoute } from "./CustomerRoute";

export interface CustomerAccountRoute extends CustomerRoute {
  accountId: string;
}
