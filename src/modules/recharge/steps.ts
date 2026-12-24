const RECHARGE_PATH = "/services/recharge";

/** The address of each recharge step. Always use these: going back to a step only works if its address is the same. */
export const RECHARGE_STEPS = {
  details: RECHARGE_PATH,
  plans: `${RECHARGE_PATH}?step=plans`,
  confirm: `${RECHARGE_PATH}?step=confirm`,
  status: (orderId: string) => `${RECHARGE_PATH}?${new URLSearchParams({ step: "recharge-status", orderId })}`,
};
