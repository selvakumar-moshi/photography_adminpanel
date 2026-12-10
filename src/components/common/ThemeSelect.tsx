import { Select, type SelectProps } from "antd";
import { THEMES, THEME_LABELS } from "../../constants/app";
import type { PhotoTheme } from "../../services/types";

type ThemeSelectProps = Omit<SelectProps<PhotoTheme>, "options">;

/** Theme dropdown (Wild Portraits / NatureScapes / Aerial View) used in forms and filters. */
const ThemeSelect = (props: ThemeSelectProps) => (
  <Select<PhotoTheme>
    placeholder="Select theme"
    options={THEMES.map((t) => ({ label: THEME_LABELS[t], value: t }))}
    {...props}
  />
);

export default ThemeSelect;
