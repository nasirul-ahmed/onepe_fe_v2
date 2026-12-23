import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Drawer from "@mui/material/Drawer";
import Skeleton from "@mui/material/Skeleton";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Row, Section } from "./Section";

const SEVERITIES = ["success", "info", "warning", "error"] as const;
type Overlay = "dialog" | "sheet" | "snackbar";

export function Feedback() {
  const [openOverlay, setOpenOverlay] = useState<Overlay | null>(null);
  const close = () => setOpenOverlay(null);

  return (
    <>
      <Section title="Alerts">
        {SEVERITIES.map((severity) => (
          <Alert key={severity} severity={severity}>
            A standard {severity} message
          </Alert>
        ))}
        {SEVERITIES.map((severity) => (
          <Alert key={severity} severity={severity} variant="filled">
            A filled {severity} message
          </Alert>
        ))}
      </Section>

      <Section title="Loading">
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }} role="status" aria-label="Loading example">
          <Skeleton variant="circular" width={40} height={40} />
          <Stack spacing={1} sx={{ flex: 1 }}>
            <Skeleton width="60%" height={16} />
            <Skeleton width="40%" height={12} />
          </Stack>
        </Stack>
      </Section>

      <Section title="Overlays">
        <Row>
          <Button variant="soft" onClick={() => setOpenOverlay("dialog")}>
            Open dialog
          </Button>
          <Button variant="soft" onClick={() => setOpenOverlay("sheet")}>
            Open bottom sheet
          </Button>
          <Button variant="soft" onClick={() => setOpenOverlay("snackbar")}>
            Show snackbar
          </Button>
        </Row>
      </Section>

      <Dialog open={openOverlay === "dialog"} onClose={close} aria-labelledby="ds-dialog-title">
        <DialogTitle id="ds-dialog-title">Leave this page?</DialogTitle>
        <DialogContent>
          <DialogContentText>Your changes haven&apos;t been saved.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button variant="text" onClick={close}>
            Stay
          </Button>
          <Button onClick={close}>Leave</Button>
        </DialogActions>
      </Dialog>

      <Drawer
        open={openOverlay === "sheet"}
        onClose={close}
        slotProps={{ paper: { role: "dialog", "aria-modal": true, "aria-labelledby": "ds-sheet-title" } }}
      >
        <Stack spacing={2} sx={{ p: 2.5 }}>
          <Typography id="ds-sheet-title" variant="h3" component="h2">
            Bottom sheet
          </Typography>
          <Typography color="textSecondary">Stays inside the app column on tablets.</Typography>
          <Button onClick={close}>Done</Button>
        </Stack>
      </Drawer>

      <Snackbar open={openOverlay === "snackbar"} onClose={close} message="Preferences saved" />
    </>
  );
}
