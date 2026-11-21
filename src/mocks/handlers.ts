import { committeeHandlers } from "./handlers/committee";
import { enterpriseCustomerHandlers } from "./handlers/enterpriseCustomer";
import { individualCustomerHandlers } from "./handlers/individualCustomer";
import { partnerHandlers } from "./handlers/partner";
import { isTestEnv, mockConfig } from "./mockConfig";

export const handlers = [
  ...((isTestEnv || mockConfig.committee) ? committeeHandlers : []),
  ...((isTestEnv || mockConfig.enterprise) ? enterpriseCustomerHandlers : []),
  ...((isTestEnv || mockConfig.individual) ? individualCustomerHandlers : []),
  ...((isTestEnv || mockConfig.partner) ? partnerHandlers : []),
];
