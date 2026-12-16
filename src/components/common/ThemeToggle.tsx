import { Tooltip } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { toggleThemeMode } from "../../app/slices/uiSlice";

/** Light / dark switch used in every header (app, auth, public, first upload). */
const ThemeToggle = ({ onDark = false }: { onDark?: boolean }) => {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((s) => s.ui.themeMode);
  const next = mode === "dark" ? "light" : "dark";
  return (
    <Tooltip title={`Switch to ${next} mode`}>
      <button
        type="button"
        className={`theme-toggle${onDark ? " on-dark" : ""}`}
        onClick={() => dispatch(toggleThemeMode())}
        aria-label={`Switch to ${next} mode`}
      >
        <span className={`theme-toggle-icon${mode === "dark" ? " is-dark" : ""}`}>
          <SunOutlined className="sun" />
          <MoonOutlined className="moon" />
        </span>
      </button>
    </Tooltip>
  );
};

export default ThemeToggle;
