import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { X } from "lucide-react";

interface OverlayHeaderProps {
  title: string;
  /** Referenced by the overlay's `aria-labelledby`. */
  titleId: string;
  /** Leave out to hide the close button. */
  onClose?: () => void;
}

/** Title and close button shared by bottom sheets and dialogs. */
export default function OverlayHeader({ title, titleId, onClose }: OverlayHeaderProps) {
  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        flexShrink: 0,
        minHeight: 60,
        px: 2,
        py: 1,
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Typography id={titleId} variant="h4" component="h2" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
        {title}
      </Typography>
      {onClose && (
        <IconButton onClick={onClose} aria-label="Close" edge="end">
          <X size={20} aria-hidden="true" />
        </IconButton>
      )}
    </Stack>
  );
}
