"use client";

import React from "react";
import Button from "@/components/Button";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import SectionHeader from "@/components/SectionHeader";
import SkeletonList from "@/components/SkeletonList";
import TextField from "@/components/TextField";
import { Typography } from "@/components/Typography";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import {
  ChevronRight,
  IndianRupee,
  Phone,
  Search,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import PlanCard from "../components/PlanCard";
import { useRechargeStore } from "@/store/recharge-store";
import { useNavigation } from "@/hooks/useNavigate";
import { cn, formatCircle } from "@/lib/utils";
import { useMobilePlans } from "@/hooks/useRecharge";
import {
  ALL_PLANS_TAB,
  countActiveFilters,
  filterPlans,
  getDataOptions,
  getPlanTabs,
  NO_PLAN_FILTERS,
  type PlanFilters,
} from "../planFilters";

interface SelectPlanViewProps {
  onSelect: (planId: string) => void;
}

function SelectPlanView({ onSelect }: SelectPlanViewProps) {
  const { navigate, goBack } = useNavigation();

  const [search, setSearch] = React.useState("");
  const [activeTab, setActiveTab] = React.useState(ALL_PLANS_TAB);
  const [filters, setFilters] = React.useState<PlanFilters>(NO_PLAN_FILTERS);

  const { openSheet } = useAppStore();
  const { selectedContact, setSelectedPlan, reset } =
    useRechargeStore();

  const {
    data: plans = [],
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useMobilePlans({
    operatorId: selectedContact?.operator,
    circleId: selectedContact?.circle,
  });

  React.useEffect(() => {
    if (!selectedContact) {
      reset();
      navigate("/services/recharge?step=details"); // back to start
    }
  }, [selectedContact]);

  const tabs = React.useMemo(() => getPlanTabs(plans), [plans]);
  const activeFilterCount = countActiveFilters(filters);

  const filteredPlans = React.useMemo(
    () => filterPlans(plans, { tab: activeTab, search, filters }),
    [plans, activeTab, search, filters],
  );

  const recommendedPlan = React.useMemo(() => {
    return plans.find((p) => [349, 399].includes(p.amount));
  }, [plans]);

  const quickRecharges = React.useMemo(() => {
    return plans.filter((p) => {
      return p.badge?.includes("Add-on");
    });
  }, [plans]);

  const onSelectPlan = (planId: string) => {
    const _plan = plans.find((plan) => plan.id === planId);

    if (!_plan) {
      console.log("No plan found for id - ", planId);
      return;
    }

    setSelectedPlan(_plan);

    onSelect(planId);
  };

  const openPlanDetailSheet = () => {
    openSheet(SHEET_TYPES.PLAN_DETAILS, { planDetails: recommendedPlan });
  };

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
    if (filteredPlans.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          message={
            plans.length === 0
              ? "No plans available for this operator and circle."
              : "No plans match your search or filters."
          }
        />
      );
    }
    return (
      <div className="grid gap-2 md:grid-cols-2">
        {filteredPlans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} onSelect={onSelectPlan} />
        ))}
      </div>
    );
  };

  if (!selectedContact) return null;

  return (
    // The whole screen scrolls: a pinned header would leave no room for plans on short screens.
    <div className="flex-1 min-h-0 w-full overflow-y-auto">
      {/* Select Number card and basic details  */}
      <div className="flex-none">
        <div className="bg-on-secondary p-4 mx-4 my-2 rounded-xl">
          <div className="flex justify-between">
            <div className="flex items-center gap-3">
              <Phone size={18} />
              <div className="flex flex-col">
                {selectedContact?.name && (
                  <Typography variant={"p"}>
                    {selectedContact?.name || ""}
                  </Typography>
                )}
                <Typography variant={"small"}>
                  {selectedContact?.phone}
                </Typography>{" "}
              </div>
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex flex-col items-end text-right">
                {selectedContact.operator && (
                  <Typography variant={"p"}>
                    {selectedContact.operator}
                  </Typography>
                )}
                {selectedContact.circle && (
                  <Typography variant={"small"} className="text-right text-on-surface-variant">
                    {formatCircle(selectedContact.circle)}
                  </Typography>
                )}
              </div>
              <button
                type="button"
                onClick={goBack}
                className="min-h-11 self-end pl-4 text-sm font-medium text-primary"
              >
                Change
              </button>
            </div>
          </div>

          {/* Recommanded Plan details */}
          {recommendedPlan && (
            <div>
              <div className="divider" />
              <SectionHeader hideLeadingBar={true} title="Recommended Plan:" />
              <span className="flex justify-between items-center">
                <div className="flex items-center">
                  <IndianRupee size={16} />
                  <Typography weight={"bold"} variant={"h5"}>
                    {recommendedPlan.amount}
                  </Typography>
                </div>
                <Button
                  onClick={() => onSelectPlan(recommendedPlan.id)}
                  variant="primary"
                  size="sm"
                >
                  Recharge
                </Button>
              </span>
              {/* plan duration */}
              <div className="flex flex-col min-w-0 mt-[4px]">
                <Typography variant={"p"} className="block truncate">
                  {recommendedPlan?.description || ""}
                </Typography>
                <button
                  type="button"
                  onClick={openPlanDetailSheet}
                  className="min-h-11 self-start pr-4 text-sm font-medium text-primary"
                >
                  Plan Details
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Data Recharges */}
        {quickRecharges.length > 0 && (
        <div className="flex flex-col gap-1 mt-2 px-4">
          <Typography variant={"p"} weight={"medium"} className="">
            Quick Recharges
          </Typography>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {quickRecharges.map((qr) => (
              <button
                key={qr.id}
                onClick={() => onSelectPlan(qr.id)}
                className="shrink-0 flex items-center gap-1 border border-[var(--color-border)] rounded-full min-h-11 px-4 text-sm text-on-surface bg-surface active:bg-surface-variant transition-colors"
              >
                <Typography variant={"p"} className="text-[.7rem]">
                  {qr.data} {" | " + qr.validity}
                </Typography>
                <ChevronRight size={14} className="text-on-surface-variant" />
              </button>
            ))}
          </div>
        </div>
        )}

        {/* Search plans */}
        <div className="flex items-center gap-2 w-full mt-2 px-4">
          <div className="flex-1 min-w-0 flex gap-1 items-center bg-surface rounded-full">
            <TextField
              type="search"
              fullWidth
              aria-label="Search plans"
              placeholder="299 or 28 days"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              startAdornment={
                <Search
                  size={14}
                  className="text-on-surface-variant shrink-0 mr-2"
                />
              }
              className="bg-transparent text-on-surface placeholder:text-on-surface-variant outline-none"
            />
          </div>
          <Button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openSheet(SHEET_TYPES.PLANS_FILTERS, {
                filters,
                dataOptions: getDataOptions(plans),
                onApply: setFilters,
              });
            }}
            aria-label={
              activeFilterCount > 0
                ? `Filter plans, ${activeFilterCount} active`
                : "Filter plans"
            }
            className="relative h-11 w-11 min-w-0 shrink-0 p-0 flex items-center justify-center rounded-full bg-surface active:bg-surface-variant transition-colors"
          >
            <SlidersHorizontal size={22} className="text-on-surface-variant" />
            {activeFilterCount > 0 && (
              <span
                className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-on-primary"
                aria-hidden="true"
              >
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        {/* Plan categories */}
        {plans.length > 0 && (
          <div className="mt-2 flex overflow-x-auto scrollbar-hide border-b border-border">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "shrink-0 min-h-11 px-4 text-sm font-semibold transition-colors border-b-2",
                  activeTab === tab
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant",
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Plan list ── */}
      <div className="px-4 py-3">{renderPlans()}</div>
    </div>
  );
}

export default React.memo(SelectPlanView);
