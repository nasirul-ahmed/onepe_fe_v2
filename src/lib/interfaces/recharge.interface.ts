export interface MobileRechargePlan {
  id: string;
  amount: number;
  validity: string;
  data: string;
  talktime?: string;
  badge?: string;
  isPopular?: boolean;
  benefits?: Record<string, unknown>;
  description?: string;
  type?: string;
}

export interface MobileRechargeDetails {
  phone: string;
  operator?: string;
  circle?: string;
  planDetails: Partial<MobileRechargePlan>;
}
