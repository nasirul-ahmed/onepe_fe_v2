import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { TONES } from "@/theme/palette";
import { Row, Section } from "./Section";

const TYPE_SAMPLES = ["amount", "h1", "h2", "h3", "h4", "h5", "body1", "body2", "caption", "overline"] as const;
const SURFACES = [1, 2, 3, 4, 5, "variant"] as const;

function Swatch({ label, background, color }: { label: string; background: string; color: string }) {
  return (
    <Box
      sx={{ px: 1.5, py: 1, borderRadius: 1, border: "1px solid", borderColor: "divider" }}
      style={{ background, color }}
    >
      <Typography variant="caption">{label}</Typography>
    </Box>
  );
}

export function Foundations() {
  return (
    <>
      <Section title="Colours">
        {TONES.map((tone) => (
          <Row key={tone}>
            <Swatch
              label={tone}
              background={`var(--mui-palette-${tone}-main)`}
              color={`var(--mui-palette-${tone}-contrastText)`}
            />
            <Swatch
              label={`${tone} container`}
              background={`var(--mui-palette-${tone}-container)`}
              color={`var(--mui-palette-${tone}-onContainer)`}
            />
          </Row>
        ))}
        <Row>
          {SURFACES.map((level) => (
            <Swatch
              key={level}
              label={`surface ${level}`}
              background={`var(--mui-palette-surface-${level})`}
              color="var(--mui-palette-text-primary)"
            />
          ))}
        </Row>
      </Section>

      <Section title="Typography">
        <div>
          {TYPE_SAMPLES.map((variant) => (
            <Typography key={variant} variant={variant} component="p" sx={{ mb: 1 }}>
              {variant === "amount" ? "₹12,345.50" : `${variant} — Recharge in seconds`}
            </Typography>
          ))}
          <Typography variant="body2" color="textSecondary">
            Secondary text
          </Typography>
        </div>
      </Section>

      <Section title="Paper">
        <Row>
          <Paper variant="outlined" sx={{ p: 2 }}>
            outlined
          </Paper>
          <Paper variant="tonal" sx={{ p: 2 }}>
            tonal
          </Paper>
          {[1, 4, 8].map((elevation) => (
            <Paper key={elevation} elevation={elevation} sx={{ p: 2 }}>
              elevation {elevation}
            </Paper>
          ))}
        </Row>
      </Section>
    </>
  );
}
