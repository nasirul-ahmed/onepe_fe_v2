import { alertOverrides } from "./alert";
import { appBarOverrides } from "./appBar";
import { bottomNavigationOverrides } from "./bottomNavigation";
import { buttonOverrides } from "./button";
import { cardOverrides } from "./card";
import { chipOverrides } from "./chip";
import { dialogOverrides } from "./dialog";
import { drawerOverrides } from "./drawer";
import { iconButtonOverrides } from "./iconButton";
import { listOverrides } from "./list";
import { paperOverrides } from "./paper";
import { skeletonOverrides } from "./skeleton";
import { snackbarOverrides } from "./snackbar";
import { switchOverrides } from "./switch";
import { tabsOverrides } from "./tabs";
import { textFieldOverrides } from "./textField";
import type { ThemeComponents } from "./types";

export const components: ThemeComponents = {
  ...alertOverrides,
  ...appBarOverrides,
  ...bottomNavigationOverrides,
  ...buttonOverrides,
  ...cardOverrides,
  ...chipOverrides,
  ...dialogOverrides,
  ...drawerOverrides,
  ...iconButtonOverrides,
  ...listOverrides,
  ...paperOverrides,
  ...skeletonOverrides,
  ...snackbarOverrides,
  ...switchOverrides,
  ...tabsOverrides,
  ...textFieldOverrides,
};
