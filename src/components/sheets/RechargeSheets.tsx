"use client";

import { useState } from "react";
import Button from "../Button";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import {
  NO_PLAN_FILTERS,
  PRICE_RANGES,
  type PlanFilters,
} from "@/modules/recharge/planFilters";

interface PlansFilterSheetProps {
  data: {
    filters?: PlanFilters;
    dataOptions?: string[];
    onApply?: (filters: PlanFilters) => void;
  };
}

interface FilterGroupProps<T extends string> {
  title: string;
  options: readonly { value: T; label: string }[];
  selected: T | null;
  onSelect: (value: T | null) => void;
}

/** A row of toggle chips; tapping the selected chip clears it. */
function FilterGroup<T extends string>({ title, options, selected, onSelect }: FilterGroupProps<T>) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold text-on-surface">{title}</legend>
      <div className="flex gap-2 flex-wrap pt-3">
        {options.map(({ value, label }) => {
          const isSelected = selected === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(isSelected ? null : value)}
              className={cn(
                "min-h-11 px-4 rounded-full text-sm",
                isSelected
                  ? "bg-primary text-on-primary"
                  : "bg-surface-variant text-on-surface-variant",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function PlansFilterSheet({ data }: PlansFilterSheetProps) {
  const { closeSheet } = useAppStore();
  const [filters, setFilters] = useState<PlanFilters>(data.filters ?? NO_PLAN_FILTERS);

  const applyAndClose = (next: PlanFilters) => {
    data.onApply?.(next);
    closeSheet();
  };

  return (
    <div className="py-4 space-y-6">
      <FilterGroup
        title="Price"
        options={PRICE_RANGES.map(({ id, label }) => ({ value: id, label }))}
        selected={filters.price}
        onSelect={(price) => setFilters((prev) => ({ ...prev, price }))}
      />
      <FilterGroup
        title="Data"
        options={(data.dataOptions ?? []).map((value) => ({ value, label: value }))}
        selected={filters.data}
        onSelect={(selectedData) => setFilters((prev) => ({ ...prev, data: selectedData }))}
      />

      <div className="flex gap-3">
        <Button variant="outline" size="lg" onClick={() => applyAndClose(NO_PLAN_FILTERS)}>
          Reset
        </Button>
        <Button variant="primary" size="lg" className="flex-1" onClick={() => applyAndClose(filters)}>
          Apply Filters
        </Button>
      </div>
    </div>
  );
}
