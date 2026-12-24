"use client";

import { useState } from "react";
import Card from "@mui/material/Card";
import { z } from "zod";
import Button from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useDeepLink } from "@/hooks/useDeepLink";

export const promoBannerSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  imageUrl: z.url().optional(),
  ctaText: z.string(),
  action: z.string().optional(),
});

export type PromoBannerProps = z.infer<typeof promoBannerSchema>;

export default function PromoBanner({ title, subtitle, imageUrl, ctaText, action }: PromoBannerProps) {
  const { handleAction } = useDeepLink();
  const [hasImageFailed, setHasImageFailed] = useState(false);

  return (
    <Card variant="tonal" className="flex w-full flex-col items-start gap-1 p-4">
      {imageUrl && !hasImageFailed && (
        // Decorative: the title below says the same. next/image adds nothing in a static export.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          onError={() => setHasImageFailed(true)}
          className="mb-2 aspect-[5/2] w-full rounded-lg object-cover"
        />
      )}
      <Typography variant="h5" as="h2">
        {title}
      </Typography>
      {subtitle && <Typography variant="muted">{subtitle}</Typography>}
      {action && (
        <Button variant="primary" size="sm" onClick={() => handleAction(action)} className="mt-3">
          {ctaText}
        </Button>
      )}
    </Card>
  );
}
