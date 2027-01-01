"use client";

import { useState } from "react";
import ButtonBase from "@mui/material/ButtonBase";
import { z } from "zod";
import { useDeepLink } from "@/hooks/useDeepLink";
import { cn } from "@/lib/utils";

export const promoBannerSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  imageUrl: z.url().optional(),
  action: z.string().optional(),
});

export type PromoBannerProps = z.infer<typeof promoBannerSchema>;

/** A picture with the text on it. The whole banner is the button; without an action it only informs. */
export default function PromoBanner({ title, subtitle, imageUrl, action }: PromoBannerProps) {
  const { handleAction } = useDeepLink();
  const [hasImageFailed, setHasImageFailed] = useState(false);
  const hasImage = !!imageUrl && !hasImageFailed;

  const className = cn(
    "relative flex min-h-40 w-full flex-col items-start justify-end overflow-hidden rounded-2xl p-4 text-left sm:min-h-48 sm:p-6",
    // Black behind a picture, so white text can be read while it loads.
    hasImage ? "bg-black text-white" : "bg-primary text-on-primary",
  );
  const content = (
    <>
      {hasImage && (
        <>
          {/* Decorative: the title says the same. next/image adds nothing in a static export. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt=""
            onError={() => setHasImageFailed(true)}
            className="absolute inset-0 size-full object-cover"
          />
          {/* Any picture can be uploaded. Behind the text the shade stays dark enough for white text, even on white. */}
          <span className="absolute inset-0 bg-linear-to-r from-black/60 via-black/40 via-75% to-black/10" />
        </>
      )}
      <span className="relative line-clamp-2 max-w-[75%] break-words text-lg font-bold sm:text-xl">{title}</span>
      {subtitle && (
        <span className="relative mt-1 line-clamp-2 max-w-[75%] break-words text-sm sm:text-base">{subtitle}</span>
      )}
    </>
  );

  if (!action) return <div className={className}>{content}</div>;
  return (
    <ButtonBase onClick={() => handleAction(action)} className={cn("group", className)}>
      {content}
      {/* The picture covers the usual focus outline, so keyboard focus is drawn on top. */}
      <span className="absolute inset-0 rounded-2xl ring-current ring-inset group-[.Mui-focusVisible]:ring-4" />
    </ButtonBase>
  );
}
