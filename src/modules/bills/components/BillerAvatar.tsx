/** The company's initials. Providers send no logos, and a wrong logo would be worse than none. */
export default function BillerAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden="true"
      className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-bold text-on-primary-container"
    >
      {initials}
    </span>
  );
}
