"use client";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@/hooks/useTheme";
import { Controls } from "./Controls";
import { Feedback } from "./Feedback";
import { Foundations } from "./Foundations";
import { Navigation } from "./Navigation";
import { Row } from "./Section";

export default function DesignSystem() {
  const { setTheme } = useTheme();

  return (
    <main className="h-full overflow-y-auto p-4">
      <Stack spacing={2}>
        <Typography variant="h1">Design system</Typography>
        <Row>
          <Button variant="outlined" onClick={() => setTheme("light")}>
            Light
          </Button>
          <Button variant="outlined" onClick={() => setTheme("dark")}>
            Dark
          </Button>
          <Button variant="outlined" onClick={() => setTheme("system")}>
            Follow device
          </Button>
        </Row>
        <Foundations />
        <Controls />
        <Navigation />
        <Feedback />
      </Stack>
    </main>
  );
}
