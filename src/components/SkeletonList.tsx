import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

/** Placeholder rows shaped like a history or service row. */
export default function SkeletonList({ count }: { count: number }) {
  return (
    <Stack role="status" aria-label="Loading" sx={{ width: "100%" }}>
      {Array.from({ length: count }, (_, index) => (
        <Stack key={index} direction="row" spacing={1.5} sx={{ p: 1.5, alignItems: "center" }}>
          <Skeleton variant="circular" width={40} height={40} />
          <Stack spacing={1} sx={{ flex: 1 }}>
            <Skeleton width="50%" height={12} />
            <Skeleton width="33%" height={12} />
          </Stack>
          <Skeleton width={64} height={12} />
        </Stack>
      ))}
    </Stack>
  );
}
