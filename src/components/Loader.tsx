import CircularProgress from "@mui/material/CircularProgress";

/** Whole-screen wait while the app starts. Sections show their own skeletons instead. */
export default function Loader() {
  return (
    <div role="status" aria-label="Loading" className="flex h-dvh w-full items-center justify-center">
      <CircularProgress size={36} aria-hidden="true" />
    </div>
  );
}
