"use client";

import { useEffect, useMemo, useState } from "react";
import Badge from "@mui/material/Badge";
import MuiChip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import TextField from "@/components/TextField";
import { useNavigation } from "@/hooks/useNavigate";
import { useMobilePlans } from "@/hooks/useRecharge";
import type { MobileRechargePlan } from "@/lib/interfaces/recharge.interface";
import { formatCircle, formatMobile, formatOperator } from "@/lib/utils";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { useRechargeStore } from "@/store/recharge-store";
import PlanCard from "../components/PlanCard";
import {
  ALL_PLANS_TAB,
  countActiveFilters,
  filterPlans,
  getDataOptions,
  getPlanTabs,
  NO_PLAN_FILTERS,
  type PlanFilters,
} from "../planFilters";
import { RECHARGE_STEPS } from "../steps";

interface SelectPlanViewProps {
  onSelect: () => void;
}

export default function SelectPlanView({ onSelect }: SelectPlanViewProps) {
  const { navigate } = useNavigation();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState(ALL_PLANS_TAB);
  const [filters, setFilters] = useState<PlanFilters>(NO_PLAN_FILTERS);

  const openSheet = useAppStore((state) => state.openSheet);
  const contact = useRechargeStore((state) => state.selectedContact);
  const setSelectedPlan = useRechargeStore((state) => state.setSelectedPlan);

  const {
    data: plans = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useMobilePlans({ operatorId: contact?.operator, circleId: contact?.circle });

  const changeNumber = () => navigate(RECHARGE_STEPS.details);

  useEffect(() => {
    if (!contact) navigate(RECHARGE_STEPS.details, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `navigate` is new on every render
  }, [contact]);

  const visiblePlans = useMemo(
    () => filterPlans(plans, { tab: activeTab, search, filters }),
    [plans, activeTab, search, filters],
  );
  const quickPlans = plans.filter((plan) => plan.badge?.includes("Add-on"));
  const activeFilterCount = countActiveFilters(filters);

  if (!contact) return null;

  const selectPlan = (plan: MobileRechargePlan) => {
    setSelectedPlan(plan);
    onSelect();
  };

  const clearSearch = () => {
    setSearch("");
    setActiveTab(ALL_PLANS_TAB);
    setFilters(NO_PLAN_FILTERS);
  };

  const openFilters = () =>
    openSheet(SHEET_TYPES.PLANS_FILTERS, { filters, dataOptions: getDataOptions(plans), onApply: setFilters });

  const renderBrowseControls = () => (
    <>
      {quickPlans.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-on-surface">Data add-ons</h2>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-hide">
            {quickPlans.map((plan) => (
              <MuiChip
                key={plan.id}
                component="button"
                variant="outlined"
                className="shrink-0"
                label={[`₹${plan.amount}`, plan.data, plan.validity].filter(Boolean).join(" · ")}
                onClick={() => selectPlan(plan)}
              />
            ))}
          </div>
        </section>
      )}

      <div className="flex items-center gap-2">
        <TextField
          type="search"
          aria-label="Search plans"
          placeholder="299 or 28 days"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          startAdornment={<Search size={16} aria-hidden="true" />}
        />
        <IconButton
          onClick={openFilters}
          aria-label={activeFilterCount > 0 ? `Filter plans, ${activeFilterCount} active` : "Filter plans"}
        >
          <Badge badgeContent={activeFilterCount} color="primary">
            <SlidersHorizontal size={22} />
          </Badge>
        </IconButton>
      </div>

      <Tabs
        value={activeTab}
        onChange={(_, tab: string) => setActiveTab(tab)}
        variant="scrollable"
        scrollButtons={false}
        aria-label="Plan type"
        className="-mx-4 border-b border-outline-variant"
      >
        {getPlanTabs(plans).map((tab) => (
          <Tab key={tab} value={tab} label={tab} />
        ))}
      </Tabs>
    </>
  );

  const renderPlans = () => {
    if (isLoading) return <SkeletonList count={5} />;
    if (isError) {
      return (
        <ErrorState
          message="Couldn't load plans for this number."
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      );
    }
    if (plans.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          message="We don't have plans for this operator and circle yet."
          action={
            <Button variant="outline" size="sm" onClick={changeNumber}>
              Try another number
            </Button>
          }
        />
      );
    }
    if (visiblePlans.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          message="No plans match your search or filters."
          action={
            <Button variant="outline" size="sm" onClick={clearSearch}>
              Show all plans
            </Button>
          }
        />
      );
    }
    return (
      <ul className="grid gap-3 md:grid-cols-2">
        {visiblePlans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            onSelect={selectPlan}
            onShowDetails={(planDetails) => openSheet(SHEET_TYPES.PLAN_DETAILS, { planDetails })}
          />
        ))}
      </ul>
    );
  };

  const network = [
    contact.operator && formatOperator(contact.operator),
    contact.circle && formatCircle(contact.circle),
  ].filter(Boolean);

  return (
    // The whole screen scrolls: a pinned header would leave no room for plans on short screens.
    <div className="min-h-0 w-full flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4">
        <section
          aria-label="Number to recharge"
          className="flex items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-surface p-4 shadow-elevation-1"
        >
          <div className="min-w-0">
            <p className="break-words text-base font-semibold tabular-nums text-on-surface">
              {contact.name || formatMobile(contact.phone)}
            </p>
            {contact.name && (
              <p className="text-sm tabular-nums text-on-surface-variant">{formatMobile(contact.phone)}</p>
            )}
            {network.length > 0 && <p className="text-sm text-on-surface-variant">{network.join(" · ")}</p>}
          </div>
          <Button variant="outline" size="sm" className="shrink-0" onClick={changeNumber}>
            Change
          </Button>
        </section>

        {plans.length > 0 && renderBrowseControls()}

        <p role="status" className="sr-only">
          {plans.length > 0 && `${visiblePlans.length} ${visiblePlans.length === 1 ? "plan" : "plans"}`}
        </p>
        {renderPlans()}
      </div>
    </div>
  );
}
