/** One labelled plan detail, such as "Validity: 56 Days". Use inside a `dl`. */
export default function PlanFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs text-on-surface-variant">{label}</dt>
      <dd className="text-sm font-semibold text-on-surface">{value}</dd>
    </div>
  );
}
