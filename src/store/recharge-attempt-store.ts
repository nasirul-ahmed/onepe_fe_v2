import { createAttemptStore } from "./createAttemptStore";

/** What makes two requests the same recharge. Not the price: a retry at a new price is still the same recharge. */
export interface RechargeDetails {
  mobileNumber: string;
  operatorId: string;
  circleId: string;
  planId: string;
}

export const useRechargeAttemptStore = createAttemptStore<RechargeDetails>("mobile-recharge-attempt", [
  "mobileNumber",
  "operatorId",
  "circleId",
  "planId",
]);
