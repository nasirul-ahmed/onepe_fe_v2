import { useState } from "react";
import { Bell, Plus, Search } from "lucide-react";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Switch from "@mui/material/Switch";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import { TONES } from "@/theme/palette";
import { Row, Section } from "./Section";

const BUTTON_VARIANTS = ["contained", "soft", "outlined", "text"] as const;
const BUTTON_SIZES = ["small", "medium", "large"] as const;
const PLAN_TABS = ["All", "Popular", "Unlimited", "Data", "Long validity"];

export function Controls() {
  const [tab, setTab] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState("All");

  return (
    <>
      <Section title="Buttons">
        {BUTTON_VARIANTS.map((variant) => (
          <Row key={variant}>
            <Button variant={variant}>{variant}</Button>
            <Button variant={variant} color="error">
              error
            </Button>
            <Button variant={variant} disabled>
              disabled
            </Button>
            <Button variant={variant} loading>
              loading
            </Button>
          </Row>
        ))}
        <Row>
          {BUTTON_SIZES.map((size) => (
            <Button key={size} size={size} startIcon={<Plus size={18} aria-hidden="true" />}>
              {size}
            </Button>
          ))}
        </Row>
        <Row>
          <IconButton aria-label="Search">
            <Search size={20} aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Notifications" color="primary">
            <Bell size={20} aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Notifications, disabled" disabled>
            <Bell size={20} aria-hidden="true" />
          </IconButton>
        </Row>
      </Section>

      <Section title="Text fields">
        <TextField id="ds-name" label="Name" helperText="As shown on your ID" />
        <TextField
          id="ds-amount"
          label="Amount"
          defaultValue="500"
          slotProps={{
            htmlInput: { inputMode: "decimal" },
            input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
          }}
        />
        <TextField id="ds-phone" label="Mobile number" defaultValue="98765" error helperText="Enter all 10 digits" />
        <TextField id="ds-disabled" label="Disabled" defaultValue="Can't be changed" disabled />
      </Section>

      <Section title="Chips">
        <Row>
          {TONES.map((tone) => (
            <Chip key={tone} label={tone} variant="soft" color={tone} />
          ))}
        </Row>
        <Row>
          {["All", "Completed", "Failed"].map((filter) => {
            const selected = filter === selectedFilter;
            return (
              <Chip
                key={filter}
                label={filter}
                color={selected ? "primary" : "default"}
                variant={selected ? "filled" : "outlined"}
                aria-pressed={selected}
                onClick={() => setSelectedFilter(filter)}
              />
            );
          })}
        </Row>
      </Section>

      <Section title="Tabs">
        <Tabs
          value={tab}
          onChange={(_, next: number) => setTab(next)}
          variant="scrollable"
          scrollButtons={false}
          aria-label="Plan type"
        >
          {PLAN_TABS.map((label) => (
            <Tab key={label} label={label} />
          ))}
        </Tabs>
      </Section>

      <Section title="Switches">
        <Row>
          <FormControlLabel control={<Switch defaultChecked />} label="On" />
          <FormControlLabel control={<Switch />} label="Off" />
          <FormControlLabel control={<Switch defaultChecked disabled />} label="On, disabled" />
          <FormControlLabel control={<Switch disabled />} label="Off, disabled" />
        </Row>
      </Section>
    </>
  );
}
