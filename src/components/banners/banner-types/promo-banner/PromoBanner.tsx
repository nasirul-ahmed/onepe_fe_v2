import { z } from "zod";
import { cn } from "@/lib/utils";
import { useDeepLink } from "@/hooks/useDeepLink";

export interface PromoBannerProps {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  ctaText: string;
  action?: string;
}

export const promoBannerSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  imageUrl: z.url().optional(),
  ctaText: z.string(),
  action: z.string().optional(),
});

export default function PromoBanner({
  title,
  subtitle,
  imageUrl,
  ctaText,
  action,
}: PromoBannerProps) {
  const { handleAction } = useDeepLink();
  return (
    <div className="p-4 my-2 rounded-xl shadow-xl shadow-(color-[var(--color-on-background)]) bg-surface-2 text-on-surface">
      <img
        src={imageUrl}
        alt={title}
        className={cn("w-full rounded-md", !imageUrl && "hidden")}
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
      <h2 className="text-lg font-bold mt-2">{title}</h2>
      {subtitle && <p className="text-sm text-on-surface-variant">{subtitle}</p>}
      {action && (
        <button
          type="button"
          onClick={() => handleAction(action)}
          className="mt-3 min-h-11 px-4 bg-primary text-on-primary rounded-lg text-sm font-semibold"
        >
          {ctaText}
        </button>
      )}
    </div>
  );
}
