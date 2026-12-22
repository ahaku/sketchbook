import { LuMoon, LuSun } from "react-icons/lu";
import { useThemeContext } from "../../theme/ThemeContext";
import s from "./ThemeToggler.module.scss";

const ThemeToggler = () => {
  const { theme, setTheme } = useThemeContext();
  const nextTheme = theme === "light" ? "dark" : "light";
  const label = theme === "light" ? "Dark mode" : "Light mode";
  const icon = theme === "light" ? <LuMoon size={16} /> : <LuSun size={16} />;

  return (
    <button
      type="button"
      className={s.themeToggler}
      onClick={() => setTheme(nextTheme)}
      title={label}
      aria-label={label}
    >
      {icon}
    </button>
  );
};

export default ThemeToggler;
